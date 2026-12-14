"""Shop-specific links to Google. Keep reviewer details out of our files."""

REVIEW_LINKS = {
    "levitated-cannabis": "https://search.google.com/local/reviews?placeid=ChIJ7xWN5Bkp9ocRttnHmfjemM8",
}


def omit_linked_reviews(cache):
    for shop in REVIEW_LINKS:
        details = cache.get(shop, {}).get("details")
        if isinstance(details, dict):
            details.pop("reviews", None)
