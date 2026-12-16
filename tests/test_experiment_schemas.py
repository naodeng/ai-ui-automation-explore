"""Validate the offline experiment contracts and their negative cases."""
import copy
import json
import unittest
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = {
    "experiment": "experiment-plan.example.json",
    "experiment-result": "experiment-result.example.json",
    "fault-case": "fault-case.example.json",
}


def load(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def validator(name):
    schema = load(f"contracts/{name}.schema.json")
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema, format_checker=FormatChecker())


class TestExperimentSchemas(unittest.TestCase):
    def test_examples_validate(self):
        for name, filename in EXAMPLES.items():
            with self.subTest(name=name):
                self.assertEqual([], list(validator(name).iter_errors(load(f"contracts/examples/{filename}"))))

    def test_plan_requires_approval_details_and_matching_case_rules(self):
        plan = load("contracts/examples/experiment-plan.example.json")
        plan["approval"]["status"] = "approved"
        plan["rule_ids"] = ["M1-R01"]
        self.assertFalse(validator("experiment").is_valid(plan))
        plan["rule_ids"] = ["E1-R01"]
        self.assertFalse(validator("experiment").is_valid(plan))
        plan["approval"].update(reference="review-1", reviewer="reviewer", approved_at="2026-12-16T10:00:00Z",
                                content_sha256="c" * 64)
        plan.update(app_commit="a" * 40, workspace_state="clean", browser_version="Chromium test version",
                    source_sha256="b" * 64)
        self.assertTrue(validator("experiment").is_valid(plan))
        plan["workspace_state"] = "dirty"
        self.assertTrue(validator("experiment").is_valid(plan))
        plan["source_sha256"] = None
        self.assertFalse(validator("experiment").is_valid(plan))
        plan["source_sha256"] = "b" * 64
        self.assertTrue(validator("experiment").is_valid(plan))

    def test_result_rejects_negative_measurements_and_classification_without_oracle(self):
        result = load("contracts/examples/experiment-result.example.json")
        invalid = copy.deepcopy(result)
        invalid["measurements"]["model_usd"] = -1
        self.assertFalse(validator("experiment-result").is_valid(invalid))
        invalid = copy.deepcopy(result)
        invalid["classification"] = "TP"
        self.assertFalse(validator("experiment-result").is_valid(invalid))
        invalid = copy.deepcopy(result)
        invalid["measurements"]["model_usd"] = 0
        self.assertFalse(validator("experiment-result").is_valid(invalid))

    def test_result_rejects_mismatched_sample_and_requires_run_evidence(self):
        result = load("contracts/examples/experiment-result.example.json")
        result.update(status="passed", execution_started=True, run_id="E1-run-1", manifest_ref="manifest.json",
                      evidence_index="index.json", retry_count=0, sample_id="M1-F01")
        self.assertFalse(validator("experiment-result").is_valid(result))
        result["sample_id"] = "E1-F01"
        self.assertTrue(validator("experiment-result").is_valid(result))
        result["evidence_index"] = None
        self.assertFalse(validator("experiment-result").is_valid(result))

    def test_quote_subject_requires_an_id_and_coupon(self):
        result = {"schema_version": "1.0", "run_id": "E1-test", "case_id": "E1", "seed_id": "e1-threshold",
                  "status": "passed", "rule_ids": ["E1-R01"], "business_run_ids": ["business-test"],
                  "prediction": "negative", "supporting_evidence": [], "score": None,
                  "oracle_subject": {"quote_id": "quote-1", "coupon_code": "C20"}}
        self.assertTrue(validator("experiment-test-result").is_valid(result))
        result["oracle_subject"] = {"quote_id": 123}
        self.assertFalse(validator("experiment-test-result").is_valid(result))

    def test_fault_requires_independent_truth_and_approval_for_approved_samples(self):
        sample = load("contracts/examples/fault-case.example.json")
        sample["truth_ref"] = ""
        self.assertFalse(validator("fault-case").is_valid(sample))
        sample["truth_ref"] = "fixtures/experiments/truth.json"
        sample["status"] = "approved"
        self.assertFalse(validator("fault-case").is_valid(sample))


if __name__ == "__main__":
    unittest.main()
