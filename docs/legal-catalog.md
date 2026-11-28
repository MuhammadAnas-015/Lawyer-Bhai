# Legal catalog

Lawyer Bhai stores reviewed legislation in the linked Supabase project. This catalog is separate from user-uploaded documents and chats. The first import scope is federal legislation from [Pakistan Code](https://pakistancode.gov.pk/english/index) and provincial legislation from [Sindh Laws](https://www.sindhlaws.gov.pk/). Record coverage as each jurisdiction, instrument type, and revision is reviewed.

## Source packets

Capture the official publication, then prepare its UTF-8 extracted text with one top-level numbered heading per line, such as `12. Heading of the section`. Keep subsection labels in parentheses. Remove navigation, tables of contents, page headers, and page footers before splitting. Use OCR for scans and compare the extracted text with the source, including Urdu passages, schedules, and amendment notes. Keep the original source publication and review record independently of the laptop. The starter splitter handles this normalized text format.

For every text file, keep a JSON manifest with:

- `act_key` as a stable identifier across editions, `act_name`, `jurisdiction`, `revision`, `language` (`en` or `ur`), and `category`.
- `source_url` as the official HTTPS URL of that specific publication.
- `text_file` as a path relative to the manifest.
- `effective_from` and optional `effective_to` in ISO date format. End dates are exclusive.
- `verified` as a boolean. Set it to true only after checking the source, dates, revision, and section boundaries. Omit it for an unreviewed import. Unreviewed versions remain outside retrieval.

Run from the repo root:

    python backend/ingest_legal_catalog.py path/to/manifest.json
    python backend/ingest_legal_catalog.py path/to/manifest.json --apply

The first command parses and validates locally. The second generates embeddings and upserts into Supabase in batches. Repeating the same packet upserts on jurisdiction, act, revision, language, and section. When replacing a legal revision, close the prior effective interval and review coverage of the new one. The importer does not infer dates or resolve conflicting versions.

## Backend configuration

The production FastAPI backend runs in the [Lawyer Bhai Docker Space](https://huggingface.co/spaces/Muhammadanas015/lawyer-bhai-api). The Space has its own repository and runtime. Compare its current backend files with the reviewed GitHub changes before synchronizing them to the Space. Preserve the existing provider fallbacks and verify the Space build and chat response.

After populating and validating the catalog, add these settings in the Space under **Settings → Variables and secrets**. Store credential values as [Space secrets](https://huggingface.co/docs/hub/spaces-overview#managing-secrets-and-environment-variables):

- `LEGAL_CATALOG_SUPABASE_URL` and `LEGAL_CATALOG_SERVICE_KEY` for server-only database access.
- `LEGAL_EMBEDDING_URL`, `LEGAL_EMBEDDING_API_KEY`, and `LEGAL_EMBEDDING_MODEL` for an OpenAI-compatible embeddings endpoint returning vectors with 1,536 dimensions. Use the same multilingual model for ingest and search. Re-embed the corpus before switching model families.

With no catalog configuration, the existing catalog lookup remains active. With the cloud catalog configured, direct chat and law queries use keyword and semantic retrieval in a single database call. If the embedding service is unavailable, lexical search continues. Document uploads and document follow-ups still use the existing review flow. They bypass the new catalog and embedding provider.

## Release checks

- Reconcile federal and provincial coverage against official indices and confirm superseded versions are excluded from current search.
- Evaluate citations and retrieval with lawyer-reviewed English, Urdu, and Roman Urdu questions. Include exact sections, amendment dates, and questions with no applicable provision.
- Benchmark database retrieval and full chat at p50 and p95 with realistic data and an API host in the same region as the database.
- Confirm the database backup settings and perform a restore drill. Keep official source files in backed-up cloud storage so the index can be rebuilt.
