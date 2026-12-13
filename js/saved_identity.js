/* Current catalog IDs are lookup handles. Only the versioned identity is persisted. */
(function(root) {
    'use strict';

    const STORAGE_KEY = 'tcc.watchlist.v2';
    const LEGACY_SAVES_KEY = 'tcc.watchlist.v1';
    const LEGACY_SEEN_KEY = 'tcc.watchlist.seen.v1';
    const LEGACY_TARGETS_KEY = 'tcc.thresholds.v1';
    const MAX_SHARE_LENGTH = 250000;
    const normalize = value => value == null ? '' : String(value).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
    const amount = value => Number.isFinite(value) && value >= 0;
    const targetAmount = value => amount(value) && value > 0;

    // Use the complete product name, brand, category, size/weight, THC/CBD and
    // menu or product type. Treat even a potency correction as a changed match.
    // Case and whitespace can drift. Punctuation, units and variants stay exact.
    // Prices, images, dispensaries and assigned IDs can all change independently.
    function identityFor(product) {
        const identity = [
            product.name, product.brand, product.category,
            product.weight, product.size, product.thc, product.cbd,
            product.menu_type || 'rec', product.product_type || product.type,
        ].map(normalize);
        return validIdentity(identity) ? identity : null;
    }

    function validIdentity(identity) {
        return Array.isArray(identity) && identity.length === 9
            && identity.every(field => typeof field === 'string' && field === normalize(field))
            && !!(identity[0] && identity[1] && identity[2] && identity[7]);
    }

    function createCatalog(products, visibleProducts) {
        const visible = new Set(visibleProducts);
        const byId = new Map();
        const byKey = new Map();
        products.forEach(product => {
            if (product.id == null) return;
            const id = String(product.id);
            byId.set(id, byId.has(id) ? null : product);
            const identity = identityFor(product);
            if (!identity) return;
            const key = JSON.stringify(identity);
            byKey.set(key, byKey.has(key) ? null : product);
        });

        function resolve(key) {
            const product = byKey.get(key);
            if (!product || byId.get(String(product.id)) !== product || !visible.has(product)) return null;
            return product;
        }

        return {
            resolve,
            identity(id) {
                const product = byId.get(String(id));
                if (!product) return null;
                const identity = identityFor(product);
                return identity && resolve(JSON.stringify(identity)) === product ? identity : null;
            },
        };
    }

    function legacyId(value) {
        if (typeof value !== 'string' && !Number.isSafeInteger(value)) return null;
        const id = String(value).trim();
        return /^[a-z0-9][a-z0-9_.:-]{0,127}$/i.test(id) ? id : null;
    }

    function readJson(storage, key) {
        try { return JSON.parse(storage?.getItem(key)); } catch (_) { return null; }
    }

    function readKeys(storage, key) {
        const data = readJson(storage, key);
        return data && typeof data === 'object' && !Array.isArray(data) ? Object.keys(data) : [];
    }

    function readState(storage) {
        const data = readJson(storage, STORAGE_KEY);
        const records = new Map();
        const legacy = new Set();
        if (Array.isArray(data?.records)) {
            data.records.forEach(record => {
                if (!validIdentity(record?.identity)) return;
                const saved = record.saved === true;
                const target = targetAmount(record.target) ? record.target : null;
                const seen = saved && amount(record.seen?.price) ? { price: record.seen.price } : null;
                if (saved || target != null) records.set(JSON.stringify(record.identity), { identity: record.identity, saved, seen, target });
            });
        }
        if (Array.isArray(data?.legacy)) {
            data.legacy.forEach(value => {
                const id = legacyId(value);
                if (id) legacy.add(id);
            });
        }
        return { records, legacy };
    }

    function encodeShare(identities) {
        if (!identities.length) return null;
        const bytes = new TextEncoder().encode(JSON.stringify({ v: 2, identities }));
        const encoded = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
            .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return encoded.length <= MAX_SHARE_LENGTH ? encoded : null;
    }

    function decodeShare(token) {
        if (typeof token !== 'string' || token.length > MAX_SHARE_LENGTH || !/^[a-z0-9+/_-]+={0,2}$/i.test(token)) return null;
        try {
            const binary = atob(token.replace(/-/g, '+').replace(/_/g, '/'));
            const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
            const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            if (Array.isArray(data) && data.length && data.every(value => legacyId(value))) {
                return { legacy: data.map(legacyId) };
            }
            if (data?.v === 2 && Array.isArray(data.identities) && data.identities.length && data.identities.every(validIdentity)) {
                return { identities: data.identities };
            }
        } catch (_) {}
        return null;
    }

    function createStore({ products, visibleProducts = products, storage }) {
        const catalog = createCatalog(products, visibleProducts);
        const listeners = new Set();
        let state = readState(storage);

        function emitChange() {
            listeners.forEach(fn => { try { fn(); } catch (_) {} });
        }

        function commit(update, notify = true) {
            const next = readState(storage);
            if (update(next)) {
                try {
                    storage.setItem(STORAGE_KEY, JSON.stringify({
                        records: Array.from(next.records.values()),
                        legacy: Array.from(next.legacy),
                    }));
                } catch (_) { return false; }
            }
            state = next;
            if (notify) emitChange();
            return true;
        }

        function updateProduct(id, update) {
            const identity = catalog.identity(id);
            if (!identity) return false;
            const key = JSON.stringify(identity);
            return commit(({ records }) => {
                const previous = records.get(key) || { identity, saved: false, seen: null, target: null };
                const updated = update(previous);
                if (updated.saved || updated.target != null) records.set(key, updated);
                else records.delete(key);
                return true;
            });
        }

        function recordFor(id) {
            const identity = catalog.identity(id);
            return identity ? state.records.get(JSON.stringify(identity)) : null;
        }

        function idsWhere(matches) {
            const ids = [];
            state.records.forEach((record, key) => {
                if (!matches(record)) return;
                const product = catalog.resolve(key);
                if (product) ids.push(product.id);
            });
            return ids;
        }

        function legacyCount() {
            // Keep the original browser data untouched. An ID alone gives
            // us no reliable catalog version, even when the ID still exists.
            const ids = new Set(state.legacy);
            const saved = readJson(storage, LEGACY_SAVES_KEY);
            [
                ...(Array.isArray(saved) ? saved : []),
                ...readKeys(storage, LEGACY_SEEN_KEY),
                ...readKeys(storage, LEGACY_TARGETS_KEY),
            ].forEach(value => {
                const id = legacyId(value);
                if (id) ids.add(id);
            });
            return ids.size;
        }

        const seenAt = price => amount(price) ? { price } : null;
        return {
            canSave: id => !!catalog.identity(id),
            product: id => catalog.resolve(JSON.stringify(catalog.identity(id))),
            has: id => recordFor(id)?.saved === true,
            all: () => idsWhere(record => record.saved),
            getSeen: id => recordFor(id)?.seen || null,
            legacyCount,
            unavailable: () => Array.from(state.records)
                .filter(([key]) => !catalog.resolve(key)).map(([, record]) => record.identity.slice()),
            shareIdentities: () => Array.from(state.records.values())
                .filter(record => record.saved).map(record => record.identity.slice()),
            toggle(id, price) {
                let saved = false;
                const written = updateProduct(id, record => {
                    saved = !record.saved;
                    return { ...record, saved, seen: saved ? seenAt(price) : null };
                });
                return written ? saved : null;
            },
            markSeen(priceForId) {
                return commit(({ records }) => {
                    let changed = false;
                    records.forEach((record, key) => {
                        const product = record.saved && catalog.resolve(key);
                        if (!product) return;
                        const seen = seenAt(priceForId(product.id));
                        if (!seen || seen.price === record.seen?.price) return;
                        records.set(key, { ...record, seen });
                        changed = true;
                    });
                    return changed;
                }, false);
            },
            getTarget: id => recordFor(id)?.target ?? null,
            targets: () => idsWhere(record => record.target != null),
            setTarget(id, target, price) {
                if (!targetAmount(target)) return false;
                return updateProduct(id, record => ({
                    ...record, target, saved: true, seen: record.seen || seenAt(price),
                }));
            },
            clearTarget: id => updateProduct(id, record => ({ ...record, target: null })),
            importShare(share, priceForId) {
                let added = 0;
                const written = commit(({ records, legacy }) => {
                    if (share.legacy) {
                        const sizeBefore = legacy.size;
                        share.legacy.forEach(id => legacy.add(id));
                        return legacy.size !== sizeBefore;
                    }
                    share.identities.forEach(identity => {
                        const key = JSON.stringify(identity);
                        const previous = records.get(key);
                        if (previous?.saved) return;
                        const product = catalog.resolve(key);
                        records.set(key, {
                            identity, saved: true, target: previous?.target ?? null,
                            seen: product ? seenAt(priceForId(product.id)) : null,
                        });
                        added++;
                    });
                    return added > 0;
                });
                return written ? added : null;
            },
            reload() {
                state = readState(storage);
                emitChange();
            },
            onChange(fn) {
                listeners.add(fn);
                return () => listeners.delete(fn);
            },
        };
    }

    const api = { createStore, encodeShare, decodeShare, STORAGE_KEY, LEGACY_SAVES_KEY, LEGACY_SEEN_KEY, LEGACY_TARGETS_KEY };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.TCCSavedIdentity = api;
})(typeof window === 'object' ? window : globalThis);
