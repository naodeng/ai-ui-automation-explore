"""Article lifecycle gates require reviewed local evidence and human sign-off."""
import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from scripts.validate_project import validate_article_lifecycle


class TestArticleLifecycle(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.body = "Article body\n"
        self.metadata = {"status": "draft", "source": "https://example.com/docs"}

    def write(self, name, data):
        path = self.root / name
        path.write_text(json.dumps(data), encoding="utf-8")
        return hashlib.sha256(path.read_bytes()).hexdigest()

    def verification(self):
        artifact_hash = self.write("oracle.json", {"case_id": "E1", "seed_id": "e1-threshold", "run_id": "e1-test",
            "quotes": [], "orders": [], "coupon": {"coupon_code": "C20", "status": "available"}, "coupon_ledger": []})
        record = {
            "article_body_sha256": hashlib.sha256(self.body.encode()).hexdigest(),
            "tool_version": "test 1.0", "official_url": "https://example.com/docs",
            "official_checked_at": "2026-12-16T08:00:00Z", "verified_at": "2026-12-16T09:00:00Z",
            "case_ids": ["E1"], "environment": "local synthetic", "limitations": "Synthetic test",
            "commands": [{"command": "test command", "exit_code": 0}],
            "artifacts": [{"kind": "oracle_response", "path": "oracle.json", "sha256": artifact_hash}],
            "review": {"decision": "accepted", "reviewer": "reviewer-test", "reviewed_at": "2026-12-16T09:30:00Z"},
        }
        self.metadata.update(status="verified", verification_evidence="verification.json")
        return record

    def test_draft_and_verified_require_different_evidence(self):
        self.assertEqual([], validate_article_lifecycle(self.root, self.metadata, self.body))
        self.metadata["status"] = "verified"
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))
        record = self.verification()
        self.write("verification.json", record)
        self.assertEqual([], validate_article_lifecycle(self.root, self.metadata, self.body))
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, "Changed"))

    def test_verified_requires_human_review_and_real_evidence_type(self):
        record = self.verification()
        record.pop("review")
        self.write("verification.json", record)
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))
        record["review"] = {"decision": "accepted", "reviewer": "reviewer-test", "reviewed_at": "2026-12-16T09:30:00Z"}
        record["artifacts"][0]["kind"] = "log"
        self.write("verification.json", record)
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))
        record["artifacts"][0]["kind"] = "screenshot"
        self.write("verification.json", record)
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))

    def test_oracle_identity_alone_is_not_business_evidence(self):
        record = self.verification()
        record["artifacts"][0]["sha256"] = self.write("oracle.json", {
            "case_id": "E1", "seed_id": "e1-threshold", "run_id": "e1-test"})
        self.write("verification.json", record)
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))

    def test_long_form_documents_cannot_bypass_lifecycle(self):
        from scripts.validate_project import validate_long_article
        path = self.root / "article.md"
        path.write_text("---\nstatus: published\npublication: not_approved\n---\nArticle body\n", encoding="utf-8")
        self.assertTrue(validate_long_article(self.root, path))
        path.write_text("---\nstatus: draft\n---\nArticle body\n", encoding="utf-8")
        self.assertEqual([], validate_long_article(self.root, path))

    def test_rejects_path_escape_and_unreviewed_publication(self):
        self.metadata = {"status": "published", "verification_evidence": "../outside.json",
                         "publication_url": "https://example.com/article"}
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))

    def test_approved_and_published_require_bound_human_records(self):
        record = self.verification()
        verification_hash = self.write("verification.json", record)
        body_hash = hashlib.sha256(self.body.encode()).hexdigest()
        approval_hash = self.write("approval.json", {
            "decision": "approved", "reviewer": "test reviewer", "approved_at": "2026-12-16T10:00:00Z",
            "article_body_sha256": body_hash, "verification_sha256": verification_hash,
        })
        self.metadata.update(status="approved", approval_ref="approval.json")
        self.assertEqual([], validate_article_lifecycle(self.root, self.metadata, self.body))
        self.metadata.update(status="published", publication_url="https://example.com/article",
                             publication_evidence="publication.json")
        self.write("publication.json", {"url": self.metadata["publication_url"],
                   "published_at": "2026-12-16T11:00:00Z", "approval_sha256": approval_hash,
                   "article_body_sha256": body_hash})
        self.assertEqual([], validate_article_lifecycle(self.root, self.metadata, self.body))
        (self.root / "oracle.json").write_text("changed", encoding="utf-8")
        self.assertTrue(validate_article_lifecycle(self.root, self.metadata, self.body))
