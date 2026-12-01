import json
from time import monotonic
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from fastapi.testclient import TestClient

import legal_catalog
import main


STATUTE = {
    "act_name": "Sind Rented Premises Ordinance, 1979",
    "section_num": "5",
    "title": "Agreement between landlord and tenant",
    "jurisdiction": "sindh",
    "text_en": "Source-reviewed summary about written tenancy agreements.",
    "source_url": "https://www.sindhlaws.gov.pk/setup/publications_SindhCode/PUB-15-000484.pdf",
    "catalog_source": "official",
}


class BackendRepairTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)

    def test_omniroute_accepts_only_configured_secure_gateway(self):
        gateway = {
            "OMNIROUTE_BASE_URL": "https://gateway.example/v1",
            "OMNIROUTE_API_KEY": "test-key",
            "OMNIROUTE_MODEL": "configured-route",
        }
        model_response = {"choices": [{"finish_reason": "stop", "message": {"content": "Example"}}]}
        messages = [{"role": "user", "content": "Fictional example"}]
        with patch.dict("os.environ", gateway, clear=True), \
            patch.object(main, "_post_provider", return_value=model_response) as request:
            self.assertEqual(main._provider_reply(messages, "Drafting", json_mode=True), ("omniroute", "Example"))
        url, headers, body, _ = request.call_args.args
        self.assertEqual(url, "https://gateway.example/v1/chat/completions")
        self.assertEqual(headers["Authorization"], "Bearer test-key")
        self.assertEqual(body["model"], "configured-route")
        self.assertEqual(body["response_format"], {"type": "json_object"})
        gateway["OMNIROUTE_BASE_URL"] = "http://gateway.example/v1"
        with patch.dict("os.environ", gateway, clear=True), patch.object(main, "_post_provider") as request:
            self.assertEqual(main._provider_reply(messages), ("rule-based", None))
        request.assert_not_called()

    def test_supported_gemini_model_and_no_reasoning_text(self):
        result = {"candidates": [{"finishReason": "STOP", "content": {"parts": [
            {"text": "internal", "thought": True}, {"text": "Answer"},
        ]}}]}
        with patch.dict("os.environ", {"GEMINI_API_KEY": "test"}, clear=True), patch.object(
            main, "_post_provider", return_value=result
        ) as request:
            answer = main._call_gemini(
                [{"role": "user", "content": "Example"}], "System", monotonic() + 5, json_mode=True,
            )
        self.assertEqual(answer, "Answer")
        url, headers, payload, _ = request.call_args.args
        self.assertIn("gemini-3.1-flash-lite:generateContent", url)
        self.assertEqual(headers["x-goog-api-key"], "test")
        self.assertEqual(payload["generationConfig"]["responseMimeType"], "application/json")
        self.assertEqual(payload["systemInstruction"]["parts"], [{"text": "System"}])

    def test_groq_uses_secondary_key_after_quota_failure(self):
        quota = HTTPError("https://api.groq.com", 429, "test quota", {}, None)
        result = {"choices": [{"finish_reason": "stop", "message": {"content": "Answer"}}]}
        with patch.dict("os.environ", {"GROQ_API_KEY": "test-a", "GROQ_API_KEY_2": "test-b"}, clear=True), \
            patch.object(main, "_post_provider", side_effect=[quota, result]) as request:
            reply = main._call_groq([{"role": "user", "content": "Example"}], "System", monotonic() + 5)
        self.assertEqual(reply, "Answer")
        self.assertEqual([c.args[1]["Authorization"] for c in request.call_args_list],
                         ["Bearer test-a", "Bearer test-b"])
        self.assertEqual(request.call_args.args[2]["model"], "openai/gpt-oss-20b")

    def test_legal_follow_up_keeps_topic_and_citations(self):
        with patch.object(legal_catalog, "search", return_value=[STATUTE]) as search, \
            patch.object(main, "_provider_reply", return_value=("groq", "See section 5.")) as provider:
            response = self.client.post("/chat", json={
                "message": "Does it need attestation?",
                "history": [{"role": "user", "content": "I am renting in Karachi."}],
            })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(search.call_args.kwargs["jurisdiction"], "sindh")
        self.assertIn("renting in Karachi", search.call_args.args[0])
        self.assertIn(STATUTE["source_url"], provider.call_args.args[1])
        self.assertEqual(response.json()["matched_laws"], [STATUTE])

    def test_attachment_text_goes_to_model_but_not_catalog(self):
        text = "SYNTHETIC lease reference 1234"
        with patch.object(legal_catalog, "search", return_value=[]) as search, \
            patch.object(main, "_provider_reply", return_value=("gemini", "Document reply")) as provider:
            response = self.client.post("/chat", json={
                "message": "What about rent in Karachi?" + main._ATTACHMENT_MARKER + "\n" + text,
                "document_context": True,
            })
        self.assertEqual(response.status_code, 200)
        self.assertNotIn(text, search.call_args.args[0])
        self.assertIn(text, provider.call_args.args[0][-1]["content"])

    def test_builder_gets_json_without_law_lookup(self):
        output = json.dumps({"message": "Draft ready", "draft": "## 1. Rent and payment"})
        with patch.object(legal_catalog, "search") as search, \
            patch.object(main, "_provider_reply", return_value=("groq", output)) as provider:
            response = self.client.post("/chat", json={
                "message": main._DRAFT_PREFIX + " rent agreement.",
                "document_context": True,
            })
        search.assert_not_called()
        self.assertTrue(provider.call_args.kwargs["json_mode"])
        self.assertEqual(json.loads(response.json()["reply"])["message"], "Draft ready")

    def test_outage_does_not_return_citations(self):
        with patch.object(legal_catalog, "search", return_value=[STATUTE]), \
            patch.object(main, "_provider_reply", return_value=("rule-based", None)):
            response = self.client.post("/chat", json={"message": "Rent agreement in Karachi?"})
        self.assertEqual(response.json()["matched_laws"], [])
        self.assertIn("temporarily unavailable", response.json()["reply"])

    def test_catalog_has_lexical_fallback(self):
        with patch.object(legal_catalog, "catalog_credentials", return_value=("https://example.invalid", "test")), \
            patch.object(legal_catalog, "embed", side_effect=OSError), \
            patch.object(legal_catalog, "post_json", return_value=[STATUTE]) as request:
            rows = legal_catalog.search("Karachi mein kiraya agreement kya hai?", jurisdiction="sindh")
        payload = request.call_args.args[2]
        self.assertIn('"rent" OR "agreement"', payload["query_text"])
        self.assertIsNone(payload["query_embedding"])
        self.assertEqual(rows, [STATUTE])

    def test_extract_only_skips_law_and_model(self):
        with patch.object(main, "extract_text", return_value="Example text"), \
            patch.object(main, "_assess_document") as model, patch.object(main, "smart_find_laws") as laws:
            response = self.client.post("/ocr?extract_only=true", files={"file": ("sample.png", b"test")})
        self.assertEqual(response.json()["extracted_text"], "Example text")
        self.assertEqual(response.json()["char_count"], len("Example text"))
        model.assert_not_called()
        laws.assert_not_called()


if __name__ == "__main__":
    unittest.main()
