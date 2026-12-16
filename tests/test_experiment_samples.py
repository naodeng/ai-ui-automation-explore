"""Check that candidate samples refer to approved rules and local truth fixtures."""
import json
import unittest
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "fixtures/experiments"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


class TestExperimentSamples(unittest.TestCase):
    def test_candidates_have_valid_contracts_truth_and_observations(self):
        samples = load(FIXTURES / "fault-cases.json")
        truth = load(FIXTURES / "truth.json")
        observations = load(FIXTURES / "observations.json")
        validator = Draft202012Validator(load(ROOT / "contracts/fault-case.schema.json"),
                                         format_checker=FormatChecker())
        self.assertEqual(39, len(samples))
        self.assertEqual(39, len({sample["sample_id"] for sample in samples}))
        self.assertEqual(set(truth), set(observations))
        for sample in samples:
            with self.subTest(sample=sample["sample_id"]):
                validator.validate(sample)
                case = yaml.safe_load((ROOT / "contracts/cases" / f'{sample["case_id"]}.yaml').read_text())
                rules = {rule["id"]: rule["oracle"] for rule in case["rules"]}
                self.assertTrue(set(sample["rule_ids"]).issubset(rules))
                self.assertEqual("candidate", sample["status"])
                self.assertIsNone(sample["approval_ref"])
                self.assertEqual(f'fixtures/experiments/truth.json#/{sample["sample_id"]}', sample["truth_ref"])
                self.assertEqual(rules[sample["rule_ids"][0]], sample["truth_source"])
                self.assertIn(sample["sample_id"], truth)
                self.assertIn(sample["sample_id"], observations)
        for case_id in ("E1", "M1", "S1"):
            categories = {sample["category"] for sample in samples if sample["case_id"] == case_id}
            self.assertTrue({"normal", "visual", "display_mismatch", "locator_change", "dom_change",
                             "business_fault", "design_reference"}.issubset(categories))
        design_rules = {sample["rule_ids"][0] for sample in samples if sample["category"] == "design_reference"}
        self.assertEqual(14, len(design_rules))
        causes = {truth[sample["sample_id"]]["expected_state"]["root_cause"] for sample in samples
                  if sample["category"] == "diagnosis_reference"}
        self.assertEqual({"locator", "timing", "data", "assertion", "business", "environment", "visual"}, causes)
        for sample in samples:
            if sample["category"] == "display_mismatch":
                self.assertEqual("positive", sample["expected_by_layer"]["visual"])
            if sample["category"] == "business_fault":
                self.assertEqual("negative", sample["expected_by_layer"]["visual"])


if __name__ == "__main__":
    unittest.main()
