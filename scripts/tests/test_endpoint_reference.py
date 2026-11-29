import re
import unittest

from scripts.build_endpoint_reference import SCHEMAS, SPEC, example


class EndpointExamplesTests(unittest.TestCase):
    def test_revision_request_includes_a_valid_content_hash(self):
        revision_schema = SPEC["paths"]["/v4/catalog/revisions"]["post"]["requestBody"]["content"]["application/json"]["schema"]
        revision = example(revision_schema)
        self.assertIsNotNone(re.fullmatch(r"[0-9a-f]{64}", revision.get("content_sha256", "")))

    def test_document_and_answer_examples_include_text_and_citation_offsets(self):
        text = example(SCHEMAS["V4DocumentTextResponse"], response=True)
        self.assertEqual(text["end"] - text["start"], len(text["text"]))
        self.assertTrue(text["text"])
        query = example(SCHEMAS["V4AskResponse"], response=True)
        self.assertEqual(query["citations"][0]["span"], {"start": text["start"], "end": text["end"]})
        self.assertFalse(query["not_found"])

    def test_nested_document_status_includes_required_fields(self):
        status_schema = SCHEMAS["V4DocumentStatusResponse"]
        revision_schema = SCHEMAS["V4DocumentRevisionStatus"]
        status = example(status_schema, response=True)
        self.assertEqual(set(status), set(status_schema["required"]))
        self.assertEqual(set(status["revisions"][0]), set(revision_schema["required"]))
