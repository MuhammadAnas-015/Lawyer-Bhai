# Provider recovery and Sindh tenancy pilot

The frontend deploys from GitHub to Vercel. The production backend runs in the separate Hugging Face Space `Muhammadanas015/lawyer-bhai-api`.

Deploy `backend/main.py` and `backend/legal_catalog.py` together to the Space root. Existing provider credentials remain in the Space secret store.

| Setting | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Existing Gemini credential |
| `GEMINI_MODEL` | Optional override, defaults to `gemini-3.1-flash-lite` |
| `GROQ_API_KEY`, `GROQ_API_KEY_2` | Existing Groq credentials |
| `GROQ_MODELS` | Optional comma-separated override for the supported GPT-OSS defaults |
| `LEGAL_CATALOG_SUPABASE_URL`, `LEGAL_CATALOG_SERVICE_KEY` | Server-side catalog access |
| `LEGAL_EMBEDDING_URL`, `LEGAL_EMBEDDING_API_KEY`, `LEGAL_EMBEDDING_MODEL` | Optional OpenAI-compatible 1,536-dimensional embeddings |

The idempotent Sindh pilot seed contains reviewed summaries with official source links. It currently relies on lexical retrieval. Use the same embedding model for both catalog rows and queries before enabling semantic retrieval.

Run `python -m unittest -v test_provider_recovery` from the backend directory. After deployment, check provider selection with synthetic legal chat, an attachment follow-up, and a Builder prompt. Verify the returned citations against the catalog and Space runtime logs. The unit tests use mocked provider responses.
