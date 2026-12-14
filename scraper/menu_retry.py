"""Bounded retries for idempotent menu reads. Never switch routes on a denial."""

import time

import requests


class QueryUnavailable(RuntimeError):
    """An otherwise valid storefront query was absent from the provider cache."""


def transient(exc):
    response = getattr(exc, "response", None)
    if response is not None:
        # Do not retry access denials, rate limits or long provider backoffs.
        if response.status_code >= 400:
            return (response.status_code in (502, 503, 504)
                    and "Retry-After" not in response.headers)
    if isinstance(exc, (requests.exceptions.SSLError, requests.exceptions.ProxyError)):
        return False
    if isinstance(exc, (requests.exceptions.Timeout, requests.exceptions.ConnectionError,
                        requests.exceptions.ChunkedEncodingError, QueryUnavailable)):
        return True
    # libcurl: DNS, connect, truncated body, timeout, empty response, receive.
    return getattr(exc, "code", None) in (6, 7, 18, 28, 52, 56)


class PageReads:
    """One budget per provider process. A single bad page gets at most two retries."""

    def __init__(self, budget=6):
        self.remaining = budget

    def read(self, label, fetch):
        for attempt in range(3):
            try:
                return fetch()
            except Exception as exc:
                if attempt == 2 or self.remaining <= 0 or not transient(exc):
                    raise
                self.remaining -= 1
                delay = (2, 6)[attempt]
                print(f"  {label}: {type(exc).__name__}, retrying same page in {delay}s")
                time.sleep(delay)
