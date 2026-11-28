"""Import a reviewed source packet from the manifest format in docs/legal-catalog.md."""

import argparse
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from legal_catalog import catalog_credentials, embed, post_json

OFFICIAL_HOSTS = frozenset({"pakistancode.gov.pk", "www.pakistancode.gov.pk", "sindhlaws.gov.pk", "www.sindhlaws.gov.pk"})
SECTION_HEADING = re.compile(r"^\s*(\d+[A-Za-z]{0,3})\.\s+(\S.*?)\s*$")


def parse_sections(text):
    """Split normalized text whose numbered headings start their own lines."""
    sections = {}
    current = None
    for raw_line in text.splitlines():
        line = raw_line.strip()
        heading = SECTION_HEADING.match(line)
        if heading:
            section, title = heading.groups()
            section = section.upper()
            if section in sections:
                raise ValueError(f"Duplicate section heading {section}. Check the source text.")
            current = {"section_num": section, "title": title, "lines": []}
            sections[section] = current
        elif current is not None and line:
            current["lines"].append(line)
    if not sections:
        raise ValueError("No numbered section headings were found.")
    result = []
    for section in sections.values():
        body = "\n".join(section.pop("lines"))
        if not body:
            raise ValueError(f"Section {section['section_num']} has no body.")
        result.append({**section, "body": body})
    return result


def load_packet(path):
    manifest = json.loads(path.read_text(encoding="utf-8-sig"))
    keys = ("act_key", "act_name", "jurisdiction", "revision", "category", "source_url", "language")
    metadata = {key: manifest[key].strip() for key in keys}
    if not all(metadata.values()):
        raise ValueError("Act metadata cannot be blank.")
    url = urlsplit(metadata["source_url"])
    if url.scheme != "https" or url.hostname not in OFFICIAL_HOSTS or url.username or url.password:
        raise ValueError("Use a direct HTTPS citation from an official source in the current import scope.")
    if metadata["language"] not in {"en", "ur"}:
        raise ValueError("Corpus language must be en or ur.")
    verified = manifest.get("verified", False)
    if type(verified) is not bool:
        raise ValueError("verified must be true or false.")
    start = date.fromisoformat(manifest["effective_from"]) if manifest.get("effective_from") else None
    end = date.fromisoformat(manifest["effective_to"]) if manifest.get("effective_to") else None
    if (verified and start is None) or (end is not None and (start is None or end <= start)):
        raise ValueError("Check the verified effective date and end date.")
    text_path = (path.parent / manifest["text_file"]).resolve()
    sections = parse_sections(text_path.read_text(encoding="utf-8-sig"))
    return [{
        **metadata, **section, "verified": verified,
        "effective_from": start.isoformat() if start else None,
        "effective_to": end.isoformat() if end else None,
    } for section in sections]


def upload(rows):
    credentials = catalog_credentials()
    if not credentials:
        raise ValueError("Configure the cloud catalog credentials first.")
    base, key = credentials
    for offset in range(0, len(rows), 16):
        batch = rows[offset:offset + 16]
        texts = [f"{row['act_name']} - {row['section_num']}. {row['title']}\n{row['body']}" for row in batch]
        vectors = embed(texts)
        records = [
            {**row, "embedding": json.dumps(vector, separators=(",", ":"))}
            for row, vector in zip(batch, vectors, strict=True)
        ]
        post_json(
            f"{base}/rest/v1/legal_catalog_sections?on_conflict=jurisdiction,act_key,revision,language,section_num",
            key,
            records,
            headers={"apikey": key, "Prefer": "resolution=merge-duplicates,return=minimal"},
            timeout=20,
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--apply", action="store_true", help="Embed and upsert into the cloud catalog.")
    args = parser.parse_args()
    rows = load_packet(args.manifest)
    if args.apply:
        upload(rows)
    print(f"{len(rows)} sections {'uploaded' if args.apply else 'parsed'} from {rows[0]['act_name']}.")


if __name__ == "__main__":
    main()
