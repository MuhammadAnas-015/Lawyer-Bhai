"""Server-side access to the versioned law catalog and its embedding provider."""

import json
import logging
import math
import os
import re
from urllib.request import Request, urlopen

EMBEDDING_DIMENSIONS = 1536
LOG = logging.getLogger(__name__)
_STOP_WORDS = frozenset("""a about an and are as at be by can could did do does for from had has have
    how i in is it me my of on or our please should that the their them they this to was we were
    what when where which who why will with would you your hai ka ke ki kya ko mein aur se pe par
    hello hi salam thanks""".split())
_RENT_TERMS = {
    "kiraya": "rent", "kiraye": "rent", "karaya": "rent",
    "kirayadar": "tenant", "karayedar": "tenant", "کرایہ": "rent", "کرایہدار": "tenant",
    "karainama": "agreement", "kirayanama": "agreement", "کرایہنامہ": "agreement",
    "attestation": "attest", "attested": "attest", "registration": "register",
    "evicted": "eviction", "evict": "eviction", "payments": "payment",
}


def post_json(url, key, payload, *, headers=None, timeout=4):
    request = Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            **({"Authorization": f"Bearer {key}"} if not key.startswith("sb_secret_") else {}),
            "Content-Type": "application/json",
            **(headers or {}),
        },
        method="POST",
    )
    with urlopen(request, timeout=timeout) as response:
        body = response.read()
    return json.loads(body) if body else None


def catalog_credentials():
    base = os.environ.get("LEGAL_CATALOG_SUPABASE_URL", "").strip().rstrip("/")
    key = os.environ.get("LEGAL_CATALOG_SERVICE_KEY", "").strip()
    if bool(base) != bool(key):
        raise ValueError("Set both legal catalog database variables.")
    if base and not base.startswith("https://"):
        raise ValueError("The law catalog URL must use HTTPS.")
    return (base, key) if base else None


def embed(texts):
    url = os.environ.get("LEGAL_EMBEDDING_URL", "").strip()
    key = os.environ.get("LEGAL_EMBEDDING_API_KEY", "").strip()
    model = os.environ.get("LEGAL_EMBEDDING_MODEL", "").strip()
    if not (url.startswith("https://") and key and model):
        raise ValueError("Configure the legal embedding URL, API key, and model.")
    response = post_json(url, key, {"input": texts, "model": model}, timeout=8)
    rows = sorted(response["data"], key=lambda row: row["index"])
    if [row["index"] for row in rows] != list(range(len(texts))):
        raise ValueError("The embedding response did not match its inputs.")
    vectors = [row["embedding"] for row in rows]
    for vector in vectors:
        if len(vector) != EMBEDDING_DIMENSIONS or not all(
            isinstance(value, (float, int)) and math.isfinite(value) for value in vector
        ) or not any(vector):
            raise ValueError("Expected nonzero finite 1536-dimensional law embeddings.")
    return vectors



def lexical_query(query):
    words = re.findall(r"[^\W_]+", query.casefold())
    keys = dict.fromkeys(_RENT_TERMS.get(word, word) for word in words
                        if len(word) >= 3 and word not in _STOP_WORDS)
    return " OR ".join('"' + term + '"' for term in list(keys)[:12])

def search(query, *, category=None, limit=5, jurisdiction=None, use_embeddings=True):
    """Return None for an unconfigured catalog, and an empty list for a real miss."""
    credentials = catalog_credentials()
    if credentials is None:
        return None
    normalized = " ".join(query.split())[:600]
    if not normalized:
        return []
    terms = lexical_query(normalized)
    if not terms:
        return []
    base, key = credentials
    vector = None
    if use_embeddings:
        try:
            vector = embed([normalized])[0]
        except (OSError, ValueError, TypeError, KeyError):
            LOG.warning("Legal embedding unavailable. Continuing with lexical retrieval.")
    vector_literal = json.dumps(vector, separators=(",", ":")) if vector is not None else None
    rows = post_json(
        f"{base}/rest/v1/rpc/search_legal_catalog",
        key,
        {
            "query_text": terms,
            "query_embedding": vector_literal,
            "requested_count": min(max(limit, 1), 20),
            "requested_category": category,
            "requested_jurisdiction": jurisdiction,
        },
        headers={"apikey": key},
    )
    if not isinstance(rows, list):
        raise ValueError("The law catalog response must be a list.")
    return [{**row, "catalog_source": "official"} for row in rows]
