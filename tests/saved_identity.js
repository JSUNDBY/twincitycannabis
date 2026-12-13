const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');
const {
    createStore, encodeShare, decodeShare, STORAGE_KEY,
    LEGACY_SAVES_KEY, LEGACY_SEEN_KEY, LEGACY_TARGETS_KEY,
} = require('../js/saved_identity.js');

function memoryStorage(initial = {}) {
    const values = new Map(Object.entries(initial));
    return {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
    };
}

function loadCatalog(ref) {
    const source = execFileSync('git', ['show', `${ref}:js/data.js`], {
        cwd: path.resolve(__dirname, '..'), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    });
    const context = { window: {} };
    runInNewContext(source, context);
    return context.window.TCC.products;
}

const baseline = {
    id: 17, name: 'Crème Soda', brand: 'Trail Drinks', category: 'beverage',
    size: '12oz', thc: '5mg', cbd: '0mg', type: 'soda',
};
const reassigned = { ...baseline, id: 'deck-33', name: '  CRE\u0300ME   Soda ', brand: 'TRAIL DRINKS', menu_type: 'rec' };
const replacement = { ...baseline, name: 'Cherry Soda' };

test('a real December ID reassignment preserves the product and its price target', () => {
    const before = loadCatalog('e70f187c79');
    const after = loadCatalog('b6eb0a98ab');
    assert.equal(before.find(p => p.id === 'ds0019').name, 'Gorilla Zkittles - 1g PreRoll');
    assert.equal(after.find(p => p.id === 'ds0019').name, 'Pineapple Donut - 1/8oz');
    assert.equal(after.find(p => p.id === 'ds0005').name, 'Gorilla Zkittles - 1g PreRoll');

    const storage = memoryStorage();
    const original = createStore({ products: before, storage });
    assert.equal(original.setTarget('ds0019', 9, 12), true);
    const refreshed = createStore({ products: after, storage });
    assert.deepEqual(refreshed.all(), ['ds0005']);
    assert.deepEqual(refreshed.targets(), ['ds0005']);
    assert.deepEqual(refreshed.getSeen('ds0005'), { price: 12 });
    assert.equal(refreshed.getTarget('ds0005'), 9);
    assert.equal(refreshed.has('ds0019'), false);
    assert.equal(refreshed.getTarget('ds0019'), null);
    assert.equal(refreshed.getSeen('ds0019'), null);
});

test('saves and targets stay apart from reused IDs when missing, ambiguous or filtered', () => {
    const storage = memoryStorage();
    const original = createStore({ products: [baseline], storage });
    assert.equal(original.toggle('17', 14), true);
    assert.equal(original.setTarget(17, 10, 14), true);
    assert.deepEqual(original.all(), [17]);

    const noMatchCatalogs = [
        { products: [replacement] },
        { products: [replacement, reassigned, { ...reassigned, id: 'deck-34' }] },
        { products: [reassigned, { ...replacement, id: reassigned.id }] },
        { products: [replacement, reassigned], visibleProducts: [replacement] },
    ];
    noMatchCatalogs.forEach(catalog => {
        const unavailable = createStore({ ...catalog, storage });
        assert.deepEqual(unavailable.all(), []);
        assert.deepEqual(unavailable.targets(), []);
        assert.equal(unavailable.getSeen(17), null);
        assert.equal(unavailable.unavailable().length, 1);
        assert.equal(unavailable.canSave(reassigned.id), false);
        assert.equal(unavailable.toggle(reassigned.id, 8), null);
    });

    const restored = createStore({ products: [replacement, reassigned], storage });
    assert.deepEqual(restored.all(), ['deck-33']);
    assert.equal(restored.unavailable().length, 0);
    assert.deepEqual(restored.getSeen('deck-33'), { price: 14 });
    assert.equal(restored.getTarget('deck-33'), 10);
    assert.equal(restored.markSeen(id => id === reassigned.id ? 8 : 6), true);
    assert.equal(restored.getSeen('deck-33').price, 8);
});

test('a similar name cannot substitute for a different brand, category, strength, size or type', () => {
    const storage = memoryStorage();
    createStore({ products: [baseline], storage }).toggle(17, 20);

    [
        { name: 'Crème-Soda' }, { brand: 'Other Drinks' }, { category: 'edible' },
        { weight: '5g' }, { size: '16oz' }, { thc: '10mg' }, { cbd: '2mg' },
        { menu_type: 'med' }, { type: 'seltzer' },
    ].forEach(variant => {
        const catalog = [replacement, { ...reassigned, ...variant }];
        const result = createStore({ products: catalog, storage });
        assert.deepEqual(result.all(), [], JSON.stringify(variant));
        assert.equal(result.unavailable().length, 1);
    });
});

test('legacy browser data and numeric-only share links are quarantined without rewriting the original keys', () => {
    const legacy = {
        [LEGACY_SAVES_KEY]: JSON.stringify([17, 'ds0019']),
        [LEGACY_SEEN_KEY]: JSON.stringify({ 17: { price: 24 }, ds0019: { price: 30 } }),
        [LEGACY_TARGETS_KEY]: JSON.stringify({ 17: 18, ds0019: 20, 59: 7 }),
    };
    const storage = memoryStorage(legacy);
    const watch = createStore({ products: [replacement, reassigned], storage });
    assert.deepEqual(watch.all(), []);
    assert.equal(watch.legacyCount(), 3);
    assert.equal(watch.getTarget(17), null);
    assert.equal(watch.getSeen(17), null);
    assert.equal(storage.getItem(STORAGE_KEY), null);

    const sharedLegacy = decodeShare(btoa(JSON.stringify([17, 'ds0019', '104'])));
    assert.equal(watch.importShare(sharedLegacy, () => 8), 0);
    assert.equal(watch.legacyCount(), 4);
    assert.deepEqual(watch.all(), []);
    assert.equal(watch.toggle('deck-33', 12), true);
    assert.deepEqual(watch.all(), ['deck-33']);
    Object.entries(legacy).forEach(([key, value]) => assert.equal(storage.getItem(key), value));
    assert.equal(createStore({ products: [reassigned], storage }).legacyCount(), 4);
});

test('a share link carries Unicode identities across catalogs and preserves missing items for later', () => {
    const original = createStore({ products: [baseline], storage: memoryStorage() });
    original.setTarget(17, 18, 24);
    const token = encodeShare(original.shareIdentities());
    assert.match(token, /^[a-zA-Z0-9_-]+$/);
    assert.equal(decodeShare('bad share token'), null);
    assert.equal(decodeShare(btoa('{"v":1,"identities":[]}')), null);
    const share = decodeShare(token);

    const storage = memoryStorage();
    const imported = createStore({ products: [replacement], storage });
    assert.equal(imported.importShare(share, () => 5), 1);
    assert.equal(imported.importShare(share, () => 5), 0);
    assert.deepEqual(imported.all(), []);
    assert.equal(imported.unavailable().length, 1);
    assert.equal(encodeShare(imported.shareIdentities()), token);
    const restored = createStore({ products: [reassigned, replacement], storage });
    assert.deepEqual(restored.all(), ['deck-33']);
    assert.equal(restored.getSeen('deck-33'), null);
    assert.equal(restored.getTarget('deck-33'), null);
});

test('watchlist listeners, stale tabs and storage failures report consistent results', () => {
    const storage = memoryStorage();
    const products = [baseline, { ...replacement, id: 'replacement' }];
    const first = createStore({ products, storage });
    const second = createStore({ products, storage });
    let calls = 0;
    const unsubscribe = first.onChange(() => calls++);
    assert.equal(first.toggle('17', 15), true);
    assert.equal(second.toggle('replacement', 12), true);
    first.reload();
    assert.equal(calls, 2);
    assert.deepEqual(first.all(), [17, 'replacement']);
    unsubscribe();
    assert.equal(first.toggle(17, 15), false);
    assert.equal(calls, 2);

    const blocked = createStore({ products, storage: {
        getItem() { throw new Error('Storage unavailable'); },
        setItem() { throw new Error('Storage unavailable'); },
    } });
    assert.equal(blocked.toggle(17, 15), null);
    assert.equal(blocked.setTarget(17, 10, 15), false);
    assert.equal(blocked.has(17), false);
});
