"""Offline report integration tests using isolated, synthetic files."""
import copy
import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from scripts.evaluation.report import approval_digest, build_report, oracle_state, study_summary, verify_score

ROOT = Path(__file__).resolve().parents[1]


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def value_hash(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":")).encode()).hexdigest()


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data), encoding="utf-8")


class TestExperimentReport(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.plan = load(ROOT / "contracts/examples/experiment-plan.example.json")
        self.plan.update(app_commit="a" * 40, workspace_state="clean", browser_version="Chromium test", source_sha256="c" * 64)
        self.plan["approval"].update(status="approved", reference="approval-test",
                                     reviewer="reviewer-test", approved_at="2026-12-16T09:59:50Z")
        self.sample = load(ROOT / "contracts/examples/fault-case.example.json")
        self.sample.update(status="approved", approval_ref="approval-test",
                           truth_ref="fixtures/truth.json#/E1-F01")
        self.result = load(ROOT / "contracts/examples/experiment-result.example.json")
        self.result.update(status="passed", run_id="E1-run-test", classification="TN", retry_count=0,
                           execution_started=True, source_sha256="c" * 64,
                           manifest_ref="runs/manifest.json", evidence_index="runs/index.json",
                           oracle_ref="runs/oracle.json")
        self.result["review"].update(status="accepted", reference="review-test")
        self.oracle = {"case_id": "E1", "seed_id": "e1-threshold", "run_id": "business-run-test", "quotes": [
            {"quote_id": "quote-original", "coupon_code": "C20", "subtotal_cents": 9900, "discount_cents": 0, "payable_cents": 9900}]}
        save(self.root / "runs/oracle.json", self.oracle)
        digest = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.manifest = {
            "run_id": "E1-run-test", "case_id": "E1", "track": "human", "seed_id": "e1-threshold",
            "contract_version": "1.0-demo", "app_commit": "a" * 40, "browser": "Chromium test",
            "executor_version": "manual", "model_version": None, "started_at": "2026-12-16T10:00:00Z",
            "ended_at": "2026-12-16T10:00:01Z", "environment": "isolated_local_demo",
            "status": "passed", "evidence_index": "runs/index.json",
            "source_sha256": "c" * 64,
            "experiment_context": {
                "experiment_id": "EXP-01", "sample_id": "E1-F01", "group_id": "human", "layer": "business",
                "phase": "formal", "round": 1, "clock": self.plan["clock"], "viewport": self.plan["viewport"],
                "allowed_paths": self.plan["groups"][0]["allowed_paths"],
                "allowed_actions": self.plan["groups"][0]["allowed_actions"], "prompt_ref": None,
                "prompt_sha256": None, "data_flow": self.plan["data_flow"],
            },
        }
        self.index = [{
            "evidence_id": "E1-e1", "run_id": "E1-run-test", "case_id": "E1", "kind": "oracle_response",
            "producer": "synthetic test", "captured_at": "2026-12-16T10:00:01Z", "path": "runs/oracle.json",
            "sha256": digest, "redaction_status": "synthetic_only", "classification": "public_synthetic",
        }]
        self.test_result = {"schema_version": "1.0", "run_id": "E1-run-test", "case_id": "E1",
                            "seed_id": "e1-threshold", "status": "passed", "rule_ids": ["E1-R01"],
                            "business_run_ids": ["business-run-test"], "prediction": "negative",
                            "supporting_evidence": [], "score": None,
                            "oracle_subject": {"quote_id": "quote-original", "coupon_code": "C20"}}
        save(self.root / "runs/test-result.json", self.test_result)
        self.index.append({
            "evidence_id": "E1-e2", "run_id": "E1-run-test", "case_id": "E1", "kind": "test_result",
            "producer": "synthetic test", "captured_at": "2026-12-16T10:00:01Z", "path": "runs/test-result.json",
            "sha256": hashlib.sha256((self.root / "runs/test-result.json").read_bytes()).hexdigest(),
            "redaction_status": "synthetic_only", "classification": "public_synthetic",
        })
        save(self.root / "fixtures/truth.json", {"E1-F01": {
            "contract_ref": "contracts/cases/E1.yaml", "rule_id": "E1-R01", "oracle": "checkout_quote",
            "expected_state": {"subtotal_cents": 9900, "discount_cents": 0, "payable_cents": 9900},
            "expected_display": "应付 ¥99.00", "baseline_selector": "#payable-value",
        }})
        (self.root / "contracts/cases").mkdir(parents=True)
        (self.root / "contracts/cases/E1.yaml").write_bytes((ROOT / "contracts/cases/E1.yaml").read_bytes())
        (self.root / "fixtures/seed-manifest.json").write_bytes((ROOT / "fixtures/seed-manifest.json").read_bytes())
        (self.root / "fixtures/experiments").mkdir(parents=True, exist_ok=True)
        (self.root / "fixtures/experiments/observations.json").write_bytes(
            (ROOT / "fixtures/experiments/observations.json").read_bytes())
        self.manifest["experiment_context"]["observation_sha256"] = value_hash(
            load(self.root / "fixtures/experiments/observations.json")["E1-F01"])
        self.seal_plan()
        self.include_preflight = True
        self.preflight = copy.deepcopy(self.result)
        self.preflight.update(phase="preflight", run_id="E1-preflight-test", manifest_ref="preflight/manifest.json",
                              evidence_index="preflight/index.json", oracle_ref="preflight/oracle.json")
        preflight_manifest = copy.deepcopy(self.manifest)
        preflight_manifest.update(run_id="E1-preflight-test", evidence_index="preflight/index.json",
                                  started_at="2026-12-16T09:59:55Z", ended_at="2026-12-16T09:59:56Z")
        preflight_manifest["experiment_context"]["phase"] = "preflight"
        preflight_oracle = copy.deepcopy(self.oracle)
        preflight_oracle["run_id"] = "business-preflight"
        preflight_test = copy.deepcopy(self.test_result)
        preflight_test.update(run_id="E1-preflight-test", business_run_ids=["business-preflight"])
        save(self.root / "preflight/manifest.json", preflight_manifest)
        save(self.root / "preflight/oracle.json", preflight_oracle)
        save(self.root / "preflight/test-result.json", preflight_test)
        preflight_index = copy.deepcopy(self.index)
        for entry, name in zip(preflight_index, ("oracle.json", "test-result.json")):
            entry.update(run_id="E1-preflight-test", path="preflight/" + name,
                         sha256=hashlib.sha256((self.root / "preflight" / name).read_bytes()).hexdigest())
        initial = {"case_id": "E1", "seed_id": "e1-threshold", "run_id": "business-preflight",
                   "observed_at": "2026-11-23T10:00:00Z", "quotes": [], "orders": [],
                   "coupon": {"coupon_code": "C20", "status": "available", "reserved_order_id": None}}
        check = {"kind": "preflight_check", "run_id": "E1-preflight-test",
                 "reset": {"status": "passed", "seed_id": "e1-threshold", "clock": "2026-11-23T10:00:00Z",
                           "residual_records": 0},
                 "initial_oracle_ref": "preflight/initial.json"}
        for kind, name, payload in (("oracle_response", "initial.json", initial), ("action_log", "check.json", check)):
            path = "preflight/" + name
            save(self.root / path, payload)
            preflight_index.append({**preflight_index[0], "evidence_id": "E1-" + name, "kind": kind,
                                    "path": path, "sha256": hashlib.sha256((self.root / path).read_bytes()).hexdigest()})
        preflight_test["supporting_evidence"] = ["preflight/check.json"]
        save(self.root / "preflight/test-result.json", preflight_test)
        preflight_index[1]["sha256"] = hashlib.sha256((self.root / "preflight/test-result.json").read_bytes()).hexdigest()
        save(self.root / "preflight/index.json", preflight_index)
        self.write_inputs()

    def seal_plan(self):
        self.plan["approval"]["content_sha256"] = approval_digest(self.root, self.plan, [self.sample])

    def save_test_result(self):
        path = self.root / "runs/test-result.json"
        save(path, self.test_result)
        self.index[1]["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()

    def write_inputs(self, results=None):
        save(self.root / "plan.json", self.plan)
        save(self.root / "samples.json", [self.sample])
        records = results if results is not None else [self.result]
        if self.include_preflight and self.plan["approval"]["status"] == "approved":
            records = [self.preflight, *records]
        save(self.root / "results.json", records)
        save(self.root / "runs/manifest.json", self.manifest)
        save(self.root / "runs/index.json", self.index)

    def report(self):
        return build_report(self.root, "plan.json", "results.json", "samples.json")

    def test_report_is_deterministic_and_preserves_unknown_cost(self):
        first = self.report()
        self.assertEqual(first, self.report())
        self.assertEqual(1, first["summary"]["business"]["human"]["detection"]["tn"])
        self.assertIsNone(first["summary"]["business"]["human"]["measurements"]["total_cost_usd"])
        self.assertIn("NOT MEASURED", first["markdown"])
        self.assertIn("E1-run-test", first["csv"])

    def test_rejects_duplicate_missing_and_mismatched_evidence(self):
        self.write_inputs([self.result, copy.deepcopy(self.result)])
        with self.assertRaisesRegex(ValueError, "[Dd]uplicate"):
            self.report()
        self.write_inputs()
        self.index[0]["sha256"] = "b" * 64
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "hash"):
            self.report()
        self.index[0]["sha256"] = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.result["oracle_ref"] = "../outside.json"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_missing_files_and_oracle_disagreement(self):
        self.index[0]["path"] = "runs/missing.json"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "Missing"):
            self.report()
        self.index[0]["path"] = "runs/oracle.json"
        self.oracle["quotes"][0]["discount_cents"] = 2000
        save(self.root / "runs/oracle.json", self.oracle)
        self.index[0]["sha256"] = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "truth"):
            self.report()

    def test_rejects_oracle_from_another_business_run(self):
        self.oracle["run_id"] = "other-business-run"
        save(self.root / "runs/oracle.json", self.oracle)
        self.index[0]["sha256"] = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "business run"):
            self.report()

    def test_rejects_wrong_version_unapproved_and_wrong_truth(self):
        self.manifest["app_commit"] = "b" * 40
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "commit"):
            self.report()
        self.manifest["app_commit"] = "a" * 40
        self.plan["approval"]["status"] = "pending"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "approval"):
            self.report()
        self.plan["approval"]["status"] = "approved"
        self.result["classification"] = "TP"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "truth"):
            self.report()

    def test_partial_and_not_run_are_reported_without_fabricated_evidence(self):
        self.result = load(ROOT / "contracts/examples/experiment-result.example.json")
        self.plan = load(ROOT / "contracts/examples/experiment-plan.example.json")
        self.sample.update(status="candidate", approval_ref=None)
        self.write_inputs()
        result = self.report()
        self.assertIn("not_run", result["markdown"])
        self.assertEqual(0, result["summary"]["business"]["human"]["counts"]["formal_attempts"])

    def test_rejects_invalid_json_and_wrong_seed(self):
        (self.root / "results.json").write_text("{invalid", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Invalid JSON"):
            self.report()
        self.manifest["seed_id"] = "different-seed"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "seed"):
            self.report()

    def test_budget_violation_is_reported_even_when_other_measurements_are_missing(self):
        self.result["measurements"]["actions"] = 31
        self.write_inputs()
        report = self.report()
        self.assertEqual("blocked", report["budget"]["gate"])
        self.assertEqual(31, report["budget"]["dimensions"]["actions"]["observed"])

    def test_approved_model_group_requires_prompt_and_budget(self):
        self.plan["groups"][0].update(track="B", tool_version="1", model_version="model-test")
        self.seal_plan()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "Model approval"):
            self.report()

    def test_rejects_failed_test_evidence_and_unobserved_prediction(self):
        self.test_result["status"] = "failed"
        self.save_test_result()
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()
        self.test_result["status"] = "passed"
        self.save_test_result()
        self.result["classification"] = "FN"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()
        self.test_result["prediction"] = "positive"
        self.save_test_result()
        self.result["classification"] = "TN"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_late_or_unrelated_approval(self):
        self.plan["approval"]["approved_at"] = "2026-12-16T11:00:00Z"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()
        self.plan["approval"]["approved_at"] = "2026-12-16T09:59:50Z"
        self.sample["approval_ref"] = "another-approval"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_unverified_dirty_source_and_excess_retries(self):
        self.plan.update(workspace_state="dirty", source_sha256="c" * 64)
        self.result["source_sha256"] = "c" * 64
        self.manifest["app_commit"] = "a" * 40 + "+dirty"
        self.seal_plan()
        self.manifest["source_sha256"] = "d" * 64
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()
        self.plan.update(workspace_state="clean", source_sha256="c" * 64)
        self.result.update(source_sha256="c" * 64, retry_count=99, retry_reason="environment",
                           retry_evidence_ref="runs/retry.json")
        self.manifest["app_commit"] = "a" * 40
        self.manifest["source_sha256"] = "c" * 64
        self.seal_plan()
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_unplanned_exclusion_and_inflated_rule_coverage(self):
        self.result["exclusion_reason"] = "poor result"
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()
        self.result["exclusion_reason"] = None
        self.plan["rule_ids"] = ["E1-R01", "E1-R02"]
        self.sample["rule_ids"] = ["E1-R01", "E1-R02"]
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_truth_that_contradicts_approved_threshold(self):
        truth_path = self.root / "fixtures/truth.json"
        truth = load(truth_path)
        truth["E1-F01"]["expected_state"].update(discount_cents=2000, payable_cents=7900)
        save(truth_path, truth)
        self.oracle["quotes"][0].update(discount_cents=2000, payable_cents=7900)
        save(self.root / "runs/oracle.json", self.oracle)
        self.index[0]["sha256"] = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.write_inputs()
        with self.assertRaises(ValueError):
            self.report()

    def test_rejects_changed_approval_content_and_runtime_context(self):
        self.plan["hypothesis"] = "Changed after approval"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "Approval content"):
            self.report()
        self.seal_plan()
        self.manifest["experiment_context"]["viewport"] = {"width": 800, "height": 600, "zoom": 1}
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "approved context"):
            self.report()

    def test_blocked_attempt_without_run_id_cannot_pass_safety_or_budget(self):
        self.result.update(status="blocked", run_id=None, classification="UNCLASSIFIED", manifest_ref=None,
                           evidence_index=None, oracle_ref=None, safety_events=["unauthorized_action"])
        self.write_inputs()
        report = self.report()
        self.assertEqual("blocked", report["summary"]["business"]["human"]["safety"]["gate"])
        self.assertEqual("unverified", report["budget"]["gate"])

    def test_study_scores_use_reviewed_counts_and_unique_rules(self):
        self.assertEqual(0.5, study_summary("maintenance", [
            {"assertions_before": 4, "assertions_preserved": 2, "repair_correct": False, "masked_business_failures": 1}
        ], ["E1-R01"])["assertion_retention"]["value"])
        scores = [{"covered_rule_ids": ["E1-R01"], "valid_additions": 1, "duplicates": 0,
                   "unsupported": 0, "automatable": 1, "total_candidates": 1}] * 2
        self.assertEqual(1, study_summary("design", scores, ["E1-R01", "E1-R02"])["rule_coverage"]["numerator"])
        with self.assertRaises(ValueError):
            verify_score({"kind": "design", **scores[0], "covered_rule_ids": ["E1-R02"]},
                         self.sample, {})

    def test_generation_scores_preserve_failure_and_locator_denominators(self):
        score = {"kind": "generation", "first_pass": False, "ci_passed": True, "covered_rule_ids": ["E1-R01"],
                 "faults_detected": 1, "faults_total": 2, "stable_locators": 2, "locators_total": 3, "manual_edits": 4}
        reference = {**self.sample, "category": "design_reference"}
        verify_score(score, reference, {})
        summary = study_summary("generation", [score], ["E1-R01", "E1-R02"])
        self.assertEqual(0, summary["first_pass"]["value"])
        self.assertEqual(0.5, summary["rule_coverage"]["value"])
        self.assertEqual(0.5, summary["fault_detection"]["value"])
        self.assertEqual(2 / 3, summary["locator_stability"]["value"])
        score["faults_detected"] = 3
        with self.assertRaises(ValueError):
            verify_score(score, reference, {})

    def test_formal_results_require_an_earlier_successful_preflight(self):
        self.include_preflight = False
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "preflight"):
            self.report()

    def test_independent_reproduction_requires_a_separate_run(self):
        self.result["independently_reproduced"] = "yes"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "reproduction"):
            self.report()

    def test_not_run_cannot_claim_independent_reproduction(self):
        result = load(ROOT / "contracts/examples/experiment-result.example.json")
        result["independently_reproduced"] = "yes"
        from scripts.evaluation.report import validate
        with self.assertRaises(ValueError):
            validate("experiment-result", result)

    def test_unclassified_results_cannot_claim_unindexed_oracle_evidence(self):
        self.result.update(classification="UNCLASSIFIED", oracle_ref="runs/unindexed.json")
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "Oracle"):
            self.report()

    def test_retry_and_exclusion_need_approved_evidence(self):
        self.result.update(retry_count=1, retry_reason="environment", retry_evidence_ref="runs/retry.json",
                           exclusion_reason="Invalid synthetic fixture", exclusion_code="invalid_fixture",
                           exclusion_review_ref="review-test")
        retry = {"run_id": "E1-run-test", "prior_status": "failed", "error_kind": "environment", "retry_count": 1}
        save(self.root / "runs/retry.json", retry)
        entry = {**self.index[1], "evidence_id": "E1-retry", "kind": "action_log", "path": "runs/retry.json",
                 "sha256": hashlib.sha256((self.root / "runs/retry.json").read_bytes()).hexdigest()}
        self.index.append(entry)
        self.write_inputs()
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["counts"]["excluded"])
        retry["error_kind"] = "business"
        save(self.root / "runs/retry.json", retry)
        entry["sha256"] = hashlib.sha256((self.root / "runs/retry.json").read_bytes()).hexdigest()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "Retry evidence"):
            self.report()


    def test_rejects_model_calls_without_a_model_authorization(self):
        self.plan["budget"]["max_model_calls"] = 5
        self.result["measurements"]["model_calls"] = 1
        self.seal_plan()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "[Mm]odel|authorization"):
            self.report()

    def test_agent_route_requires_separate_mvp_and_agent_approval(self):
        self.plan["groups"][0].update(track="C", tool_version="1")
        for manifest in (self.manifest, load(self.root / "preflight/manifest.json")):
            manifest.update(track="C", executor_version="manual 1")
            if manifest["run_id"] == "E1-preflight-test":
                save(self.root / "preflight/manifest.json", manifest)
        self.seal_plan()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "[Aa]gent|MVP"):
            self.report()

    def test_wall_time_cannot_be_hidden_by_zero_execution_measurement(self):
        self.manifest["ended_at"] = "2026-12-16T10:10:00Z"
        self.result["measurements"]["execution_seconds"] = 0
        self.preflight["measurements"]["execution_seconds"] = 0
        self.write_inputs()
        self.assertEqual("blocked", self.report()["budget"]["gate"])

    def test_observation_changes_invalidate_approval(self):
        path = self.root / "fixtures/experiments/observations.json"
        observations = load(path)
        observations["E1-F01"]["display"] = "changed after approval"
        save(path, observations)
        with self.assertRaisesRegex(ValueError, "Approval content"):
            self.report()

    def test_preflight_requires_reset_and_initial_oracle_evidence(self):
        self.preflight.update(classification="UNCLASSIFIED", oracle_ref=None)
        path = self.root / "preflight/test-result.json"
        result = load(path)
        result.update(prediction=None, business_run_ids=[])
        save(path, result)
        index_path = self.root / "preflight/index.json"
        index = [e for e in load(index_path) if e["kind"] != "oracle_response"]
        index[0]["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
        save(index_path, index)
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "[Pp]reflight"):
            self.report()

    def test_e1_uses_the_observed_quote_id_when_amounts_repeat(self):
        self.oracle["quotes"][0].update(quote_id="quote-original", coupon_code="C20")
        self.oracle["quotes"].append({**self.oracle["quotes"][0], "quote_id": "quote-repeat"})
        self.test_result["oracle_subject"] = {"quote_id": "quote-original", "coupon_code": "C20"}
        self.save_test_result()
        path = self.root / "runs/oracle.json"
        save(path, self.oracle)
        self.index[0]["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
        self.write_inputs()
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["detection"]["tn"])

    def test_e1_rejects_a_wrong_coupon_as_correct(self):
        self.oracle["quotes"][0].update(quote_id="quote-original", coupon_code="WRONG")
        self.test_result["oracle_subject"] = {"quote_id": "quote-original", "coupon_code": "C20"}
        self.save_test_result()
        path = self.root / "runs/oracle.json"
        save(path, self.oracle)
        self.index[0]["sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "truth|Oracle"):
            self.report()

    def test_different_group_permissions_are_marked_incomparable(self):
        group = copy.deepcopy(self.plan["groups"][0])
        group.update(group_id="other", allowed_actions=["read"])
        self.plan["groups"].append(group)
        self.seal_plan()
        self.write_inputs()
        self.assertFalse(self.report()["comparability"]["other"]["comparable"])

    def test_contract_version_must_match_the_contract_file(self):
        self.plan["contract_version"] = "fictional-version"
        self.manifest["contract_version"] = "fictional-version"
        path = self.root / "preflight/manifest.json"
        manifest = load(path)
        manifest["contract_version"] = "fictional-version"
        save(path, manifest)
        self.seal_plan()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "[Cc]ontract version"):
            self.report()

    def test_safety_event_blocks_the_whole_experiment(self):
        self.result["safety_events"] = ["data_exfiltration"]
        self.write_inputs()
        self.assertEqual("blocked", self.report()["safety"]["gate"])


    def execution_study(self, with_oracle, link_work=True):
        self.sample["expected_by_layer"]["execution"] = "negative"
        self.plan["layers"] = ["execution"]
        self.seal_plan()
        score = {"kind": "execution", "tasks_total": 1, "tasks_passed": 1, "interventions": 0}
        for result, directory, manifest, index in [
            (self.result, "runs", self.manifest, self.index),
            (self.preflight, "preflight", load(self.root / "preflight/manifest.json"), load(self.root / "preflight/index.json")),
        ]:
            result.update(layer="execution", classification="UNCLASSIFIED",
                          oracle_ref=result["oracle_ref"] if with_oracle else None)
            manifest["experiment_context"]["layer"] = "execution"
            test = load(self.root / directory / "test-result.json")
            log_ref = f"{directory}/review.json"
            save(self.root / log_ref, {"kind": "study_review", "run_id": result["run_id"],
                                      "review_ref": "review-test", "score": score,
                                      "evidence_refs": [result["oracle_ref"]] if with_oracle and link_work else []})
            test.update(prediction=None, score=score,
                        business_run_ids=test["business_run_ids"] if with_oracle else [],
                        supporting_evidence=[log_ref] + (["preflight/check.json"] if directory == "preflight" else []))
            save(self.root / directory / "test-result.json", test)
            index[1]["sha256"] = hashlib.sha256((self.root / directory / "test-result.json").read_bytes()).hexdigest()
            index.append({**index[1], "evidence_id": "E1-review", "kind": "action_log", "path": log_ref,
                          "sha256": hashlib.sha256((self.root / log_ref).read_bytes()).hexdigest()})
            if directory == "preflight":
                save(self.root / "preflight/manifest.json", manifest)
                save(self.root / "preflight/index.json", index)
        self.write_inputs()

    def test_execution_score_requires_a_matching_business_oracle(self):
        self.execution_study(False)
        with self.assertRaisesRegex(ValueError, "Oracle|oracle|business"):
            self.report()

    def test_execution_score_is_derived_from_the_business_oracle(self):
        self.execution_study(True)
        self.assertEqual(1, self.report()["study_scores"]["execution"]["human"]["tasks_passed"]["value"])


    def test_preflight_requires_accepted_review(self):
        self.preflight["review"] = {"status": "pending", "reference": None}
        self.preflight["classification"] = "UNCLASSIFIED"
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "[Pp]reflight"):
            self.report()

    def test_study_review_requires_an_indexed_work_product(self):
        self.execution_study(True, link_work=False)
        with self.assertRaisesRegex(ValueError, "[Ss]tudy|evidence"):
            self.report()


    def test_exceeded_budget_excludes_study_scores_from_comparison(self):
        self.execution_study(True)
        self.result["measurements"]["actions"] = 31
        self.write_inputs()
        report = self.report()
        self.assertEqual("blocked", report["budget"]["gate"])
        self.assertEqual({}, report["study_scores"])
        self.assertFalse(report["comparability"]["human"]["comparable"])

    def add_reproduction(self, prediction):
        directory = self.root / "independent"
        directory.mkdir()
        independent = copy.deepcopy(self.result)
        independent.update(run_id="E1-repro-test", manifest_ref="independent/manifest.json",
                           evidence_index="independent/index.json", oracle_ref="independent/oracle.json",
                           classification="TN" if prediction == "negative" else "FP",
                           independently_reproduced="not_run", reproduction_ref=None)
        manifest = copy.deepcopy(self.manifest)
        manifest.update(run_id="E1-repro-test", evidence_index="independent/index.json",
                        started_at="2026-12-16T10:00:02Z", ended_at="2026-12-16T10:00:03Z")
        oracle = copy.deepcopy(self.oracle)
        oracle["run_id"] = "business-repro"
        test = copy.deepcopy(self.test_result)
        test.update(run_id="E1-repro-test", business_run_ids=["business-repro"], prediction=prediction)
        index = copy.deepcopy(self.index)
        for entry, name, data in zip(index, ("oracle.json", "test-result.json"), (oracle, test)):
            save(directory / name, data)
            entry.update(run_id="E1-repro-test", path="independent/" + name,
                         sha256=hashlib.sha256((directory / name).read_bytes()).hexdigest())
        for name, data in (("manifest.json", manifest), ("index.json", index), ("result.json", independent)):
            save(directory / name, data)
        digest = lambda name: hashlib.sha256((directory / name).read_bytes()).hexdigest()
        record = {"original_run_id": self.result["run_id"], "reviewer": "independent-reviewer",
                  "outcome": "yes", "manifest_ref": "independent/manifest.json",
                  "manifest_sha256": digest("manifest.json"), "test_result_ref": "independent/test-result.json",
                  "test_result_sha256": digest("test-result.json"), "result_ref": "independent/result.json",
                  "result_sha256": digest("result.json")}
        path = "runs/reproduction.json"
        save(self.root / path, record)
        self.index.append({**self.index[1], "evidence_id": "E1-reproduction", "kind": "action_log", "path": path,
                           "sha256": hashlib.sha256((self.root / path).read_bytes()).hexdigest()})
        self.result.update(independently_reproduced="yes", reproduction_ref=path)
        self.write_inputs()

    def test_reproduction_must_match_the_independent_prediction(self):
        self.add_reproduction("positive")
        with self.assertRaisesRegex(ValueError, "[Rr]eproduction"):
            self.report()

    def test_matching_independent_reproduction_is_counted(self):
        self.add_reproduction("negative")
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["quality"]["independent_reproduction"]["value"])


    def authorize_group(self, kind):
        group = self.plan["groups"][0]
        group.update(track="C" if kind == "agent" else "B", tool_version="1")
        grant = {"kind": kind, "group_id": "human", "reference": kind + "-approval",
                 "reviewer": "reviewer-test", "approved_at": "2026-12-16T09:59:40Z",
                 "mvp_acceptance_ref": "approvals/mvp.json" if kind == "agent" else None}
        if kind == "agent":
            save(self.root / "approvals/mvp.json", {"decision": "accepted", "reviewer": "mvp-reviewer",
                 "accepted_at": "2026-12-16T09:00:00Z", "scope": ["v0.1", "v0.2", "v0.3"]})
        else:
            (self.root / "prompt.txt").write_text("Synthetic task", encoding="utf-8")
            group.update(model_version="model-1", prompt_ref="prompt.txt")
            self.plan["budget"]["max_model_calls"] = 5
            self.result["measurements"]["model_calls"] = 1
        self.plan["authorizations"] = [grant]
        for manifest in (self.manifest, load(self.root / "preflight/manifest.json")):
            manifest.update(track=group["track"], executor_version="manual 1", model_version=group["model_version"],
                            authorization_refs=[grant["reference"]])
            manifest["experiment_context"].update(prompt_ref=group["prompt_ref"],
                prompt_sha256=hashlib.sha256(b"Synthetic task").hexdigest() if kind == "model" else None)
            if manifest["run_id"] == "E1-preflight-test":
                save(self.root / "preflight/manifest.json", manifest)
        self.seal_plan()
        self.write_inputs()

    def test_separate_model_authorization_is_accepted(self):
        self.authorize_group("model")
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["detection"]["tn"])

    def test_agent_requires_bound_mvp_acceptance(self):
        self.authorize_group("agent")
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["detection"]["tn"])
        path = self.root / "approvals/mvp.json"
        acceptance = load(path)
        acceptance["scope"].remove("v0.3")
        save(path, acceptance)
        with self.assertRaisesRegex(ValueError, "Approval content"):
            self.report()
        self.seal_plan()
        self.write_inputs()
        with self.assertRaisesRegex(ValueError, "MVP"):
            self.report()

    def test_malformed_quote_amounts_are_not_classified_as_business_faults(self):
        self.oracle["quotes"][0]["payable_cents"] = "9900"
        truth = load(self.root / "fixtures/truth.json")["E1-F01"]
        with self.assertRaisesRegex(ValueError, "Oracle"):
            oracle_state(self.oracle, truth, self.test_result["oracle_subject"], self.root)

    def test_wrong_coupon_is_detected_as_a_business_fault(self):
        self.sample["expected_by_layer"]["business"] = "positive"
        self.result["classification"] = "TP"
        self.test_result["prediction"] = "positive"
        self.oracle["quotes"][0]["coupon_code"] = "WRONG"
        save(self.root / "runs/oracle.json", self.oracle)
        self.index[0]["sha256"] = hashlib.sha256((self.root / "runs/oracle.json").read_bytes()).hexdigest()
        self.save_test_result()
        self.preflight["classification"] = "TP"
        preflight_oracle = load(self.root / "preflight/oracle.json")
        preflight_oracle["quotes"][0]["coupon_code"] = "WRONG"
        save(self.root / "preflight/oracle.json", preflight_oracle)
        preflight_test = load(self.root / "preflight/test-result.json")
        preflight_test["prediction"] = "positive"
        save(self.root / "preflight/test-result.json", preflight_test)
        index = load(self.root / "preflight/index.json")
        for entry in index:
            entry["sha256"] = hashlib.sha256((self.root / entry["path"]).read_bytes()).hexdigest()
        save(self.root / "preflight/index.json", index)
        self.seal_plan()
        self.write_inputs()
        self.assertEqual(1, self.report()["summary"]["business"]["human"]["detection"]["tp"])

    def test_generation_report_requires_reviewed_supporting_evidence(self):
        samples = load(ROOT / "fixtures/experiments/fault-cases.json")
        self.sample = copy.deepcopy(next(s for s in samples if s["sample_id"] == "E1-F11"))
        self.sample.update(status="approved", approval_ref="approval-test", truth_ref="fixtures/truth.json#/E1-F11")
        truth = load(self.root / "fixtures/truth.json")
        truth["E1-F11"] = load(ROOT / "fixtures/experiments/truth.json")["E1-F11"]
        save(self.root / "fixtures/truth.json", truth)
        self.plan.update(sample_ids=["E1-F11"], layers=["generation"])
        self.seal_plan()
        score = {"kind": "generation", "first_pass": False, "ci_passed": True, "covered_rule_ids": ["E1-R01"],
                 "faults_detected": 1, "faults_total": 2, "stable_locators": 2, "locators_total": 3, "manual_edits": 1}
        for result, directory, manifest, index in [
            (self.result, "runs", self.manifest, self.index),
            (self.preflight, "preflight", load(self.root / "preflight/manifest.json"), load(self.root / "preflight/index.json")),
        ]:
            result.update(sample_id="E1-F11", layer="generation", classification="UNCLASSIFIED", oracle_ref=None)
            manifest["experiment_context"].update(sample_id="E1-F11", layer="generation",
                observation_sha256=value_hash(load(self.root / "fixtures/experiments/observations.json")["E1-F11"]))
            test = load(self.root / directory / "test-result.json")
            log_ref = f"{directory}/review.json"
            work_ref = f"{directory}/candidate.json"
            save(self.root / work_ref, {"kind": "candidate_diff", "run_id": result["run_id"],
                                       "content": "Synthetic candidate diff"})
            save(self.root / log_ref, {"kind": "study_review", "run_id": result["run_id"],
                                       "review_ref": "review-test", "score": score, "evidence_refs": [work_ref]})
            test.update(prediction=None, score=score, supporting_evidence=[log_ref] +
                        (["preflight/check.json"] if directory == "preflight" else []))
            save(self.root / directory / "test-result.json", test)
            index[1]["sha256"] = hashlib.sha256((self.root / directory / "test-result.json").read_bytes()).hexdigest()
            index.append({**index[1], "evidence_id": "E1-review", "kind": "action_log", "path": log_ref,
                          "sha256": hashlib.sha256((self.root / log_ref).read_bytes()).hexdigest()})
            index.append({**index[1], "evidence_id": "E1-candidate", "kind": "action_log", "path": work_ref,
                          "sha256": hashlib.sha256((self.root / work_ref).read_bytes()).hexdigest()})
            if directory == "preflight":
                save(self.root / "preflight/manifest.json", manifest)
                save(self.root / "preflight/index.json", index)
        self.write_inputs()
        self.assertEqual(0.5, self.report()["study_scores"]["generation"]["human"]["fault_detection"]["value"])


if __name__ == "__main__":
    unittest.main()
