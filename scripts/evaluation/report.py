"""Validate offline experiment records and produce reproducible reports."""
import argparse
import csv
import hashlib
import html
import io
import json
import subprocess
from datetime import datetime
from pathlib import Path

import yaml
from jsonschema import Draft202012Validator, FormatChecker

REPO = Path(__file__).resolve().parents[2]
METRICS = (
    "import {readFileSync} from 'node:fs';"
    "import {calculateMetrics} from './scripts/evaluation/calculate-metrics.mjs';"
    "process.stdout.write(JSON.stringify(calculateMetrics(JSON.parse(readFileSync(0,'utf8')))));"
)


def safe_file(root, ref):
    if not isinstance(ref, str) or not ref:
        raise ValueError("Missing file reference")
    path = Path(ref)
    if path.is_absolute() or ".." in path.parts:
        raise ValueError("File reference must stay inside the experiment root")
    target = (root / path).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        raise ValueError(f"Missing or invalid file: {ref}")
    return target


def read_json(root, ref):
    try:
        return json.loads(safe_file(root, ref).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Invalid JSON file: {ref}") from error


def validate(name, value):
    schema = json.loads((REPO / "contracts" / f"{name}.schema.json").read_text(encoding="utf-8"))
    errors = sorted(Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(value),
                    key=lambda error: str(list(error.absolute_path)))
    if errors:
        raise ValueError(f"Invalid {name}: {list(errors[0].absolute_path)}: {errors[0].message}")


def same_time(first, second):
    return datetime.fromisoformat(first.replace("Z", "+00:00")) == datetime.fromisoformat(second.replace("Z", "+00:00"))


def instant(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def file_hash(root, ref):
    return hashlib.sha256(safe_file(root, ref).read_bytes()).hexdigest()


def canonical_hash(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":")).encode("utf-8")).hexdigest()


def observation(root, sample_id):
    return read_json(root, "fixtures/experiments/observations.json").get(sample_id)


def sample_truth(root, sample):
    file_ref, separator, pointer = sample["truth_ref"].partition("#/")
    if not separator or pointer != sample["sample_id"]:
        raise ValueError("Invalid truth reference")
    truth = read_json(root, file_ref).get(pointer)
    if not isinstance(truth, dict) or truth.get("rule_id") not in sample["rule_ids"] or truth.get("oracle") != sample["truth_source"]:
        raise ValueError("Sample truth does not match the rule")
    contract = yaml.safe_load(safe_file(root, truth["contract_ref"]).read_text(encoding="utf-8"))
    rules = {rule["id"]: rule for rule in contract["rules"]}
    if (contract["status"] != "approved_for_demo" or contract["case_id"] != sample["case_id"] or
            rules.get(truth["rule_id"], {}).get("oracle") != truth["oracle"] or
            sample["rule_ids"] != [truth["rule_id"]]):
        raise ValueError("Truth does not match the approved contract")
    rule = rules[truth["rule_id"]]
    expected = truth.get("expected_state")
    if sample["category"] == "design_reference":
        if expected != {"rule_statement": rule["statement"]}:
            raise ValueError("Design reference differs from the approved rule")
    elif sample["category"] == "diagnosis_reference":
        if (not isinstance(expected, dict) or expected.get("root_cause") not in
                ("locator", "timing", "data", "assertion", "business", "environment", "visual") or
                not expected.get("failure_description")):
            raise ValueError("Invalid diagnostic reference")
    else:
        seeds = read_json(root, "fixtures/seed-manifest.json")["cases"]
        seed = next((item for item in seeds if item["seed_id"] == sample["seed_id"]), None)
        if not seed:
            raise ValueError("Missing approved seed")
        if truth["rule_id"] == "E1-R01":
            scenario = contract["scenario"]
            subtotal = expected.get("subtotal_cents") if isinstance(expected, dict) else None
            if not isinstance(subtotal, int) or subtotal < 0:
                raise ValueError("Invalid threshold truth")
            discount = scenario["discount_amount"] * 100 if subtotal >= scenario["threshold_subtotal"] * 100 else 0
            if expected != {"subtotal_cents": subtotal, "discount_cents": discount,
                            "payable_cents": subtotal - discount + 100 * (scenario["shipping"] + scenario["tax"])}:
                raise ValueError("Truth contradicts the approved threshold")
        elif truth["rule_id"] == "M1-R02":
            transition = next(item for item in contract["transition_examples"]
                              if item["from"] == "gold" and item["event"] == "renewal_failed_at_period_end")
            if expected != {"effective_tier": transition["to"], "old_session_gold_purchase": "denied",
                            "event_version": seed["initial_conditions"]["event_version"] + 1}:
                raise ValueError("Truth contradicts the approved membership transition")
        elif truth["rule_id"] == "S1-R01":
            initial = seed["initial_conditions"]
            if (instant(sample["clock"]) >= instant(initial["sale_start"]) or
                    expected != {"campaign_started": False, "effective_orders": 0, "available": initial["stock"]}):
                raise ValueError("Truth contradicts the approved pre-sale seed")
        else:
            raise ValueError("No business truth adapter for this rule")
    return truth


def approval_digest(root, plan, samples):
    """Bind approval to the selected inputs and authorization records."""
    by_id = {sample["sample_id"]: sample for sample in samples}
    selected = []
    for sample_id in plan["sample_ids"]:
        sample = by_id.get(sample_id)
        if not sample:
            raise ValueError("Missing sample for approval")
        truth = sample_truth(root, sample)
        observed = observation(root, sample_id)
        if observed is None and sample["category"] not in ("design_reference", "diagnosis_reference"):
            raise ValueError("Missing approved observation")
        selected.append({"sample": {k: v for k, v in sample.items() if k not in ("status", "approval_ref")},
                         "truth": truth, "observation": observed,
                         "contract_sha256": file_hash(root, truth["contract_ref"])})
    prompts = {group["prompt_ref"]: file_hash(root, group["prompt_ref"])
               for group in plan["groups"] if group["prompt_ref"]}
    mvp_records = {a["mvp_acceptance_ref"]: file_hash(root, a["mvp_acceptance_ref"])
                   for a in plan.get("authorizations", []) if a["mvp_acceptance_ref"]}
    return canonical_hash({"plan": {k: v for k, v in plan.items() if k != "approval"},
                           "samples": selected, "prompts": prompts,
                           "mvp_records": mvp_records,
                           "seed_sha256": file_hash(root, "fixtures/seed-manifest.json")})


def experiment_context(plan, group, result, root):
    prompt = group["prompt_ref"]
    observed = observation(root, result["sample_id"])
    return {"experiment_id": plan["experiment_id"], "sample_id": result["sample_id"],
            "group_id": group["group_id"], "layer": result["layer"], "phase": result["phase"],
            "round": result["round"], "clock": plan["clock"], "viewport": plan["viewport"],
            "allowed_paths": group["allowed_paths"], "allowed_actions": group["allowed_actions"],
            "prompt_ref": prompt, "prompt_sha256": file_hash(root, prompt) if prompt else None,
            "data_flow": plan["data_flow"],
            "observation_sha256": canonical_hash(observed) if observed is not None else None}


def oracle_state(response, truth, subject=None, root=None):
    rule = truth["rule_id"]
    try:
        if rule == "E1-R01":
            contract = yaml.safe_load(safe_file(root, truth["contract_ref"]).read_text(encoding="utf-8"))
            coupon = contract["scenario"]["coupon_code"]
            if not isinstance(subject, dict) or not subject.get("quote_id") or subject.get("coupon_code") != coupon:
                raise ValueError("Oracle requires the approved quote subject and coupon")
            quotes = [quote for quote in response["quotes"] if quote["quote_id"] == subject["quote_id"]]
            if len(quotes) != 1:
                raise ValueError("Oracle must identify exactly one matching quote")
            if (any(type(quotes[0][key]) is not int for key in ("subtotal_cents", "discount_cents", "payable_cents")) or
                    not isinstance(quotes[0]["coupon_code"], str)):
                raise ValueError("Invalid quote Oracle")
            return {key: quotes[0][key] for key in ("subtotal_cents", "discount_cents", "payable_cents", "coupon_code")}
        if rule == "M1-R02":
            auth = response["membership_authorization"]
            if (auth["effective_tier"] not in ("normal", "silver", "gold", "platinum") or auth["decision"] not in ("allowed", "denied") or
                    type(auth["event_version"]) is not int):
                raise ValueError("Invalid membership Oracle")
            return {"effective_tier": auth["effective_tier"], "old_session_gold_purchase": auth["decision"],
                    "event_version": auth["event_version"]}
        if rule == "S1-R01":
            if (response["campaign"]["status"] not in ("not_started", "open", "sold_out") or
                    not isinstance(response["orders"], list) or
                    any(not isinstance(order, dict) or order.get("status") not in
                        ("reserved", "success", "cancelled", "expired") for order in response["orders"]) or
                    type(response["stock_buckets"]["available"]) is not int):
                raise ValueError("Invalid stock Oracle")
            return {"campaign_started": response["campaign"]["status"] != "not_started",
                    "effective_orders": sum(order["status"] == "success" for order in response["orders"]),
                    "available": response["stock_buckets"]["available"]}
    except (KeyError, TypeError) as error:
        raise ValueError("Oracle response lacks required truth fields") from error
    raise ValueError(f"No Oracle adapter for {rule}")


def matches_truth(root, actual, truth):
    expected = truth["expected_state"]
    if truth["rule_id"] == "E1-R01":
        contract = yaml.safe_load(safe_file(root, truth["contract_ref"]).read_text(encoding="utf-8"))
        expected = {**expected, "coupon_code": contract["scenario"]["coupon_code"]}
    return actual == expected


def verify_authorizations(root, plan, group, result, manifest):
    grants = [item for item in plan.get("authorizations", []) if item["group_id"] == group["group_id"]]
    needed = set()
    if group["model_version"]:
        needed.add("model")
    if group["track"] == "C":
        needed.add("agent")
    if (result["measurements"]["model_calls"] or 0) > 0 and not group["model_version"]:
        raise ValueError("Model calls require a declared model and authorization")
    if {item["kind"] for item in grants} != needed or len(grants) != len(needed):
        raise ValueError("Model or Agent authorization is missing or duplicated")
    refs = []
    for grant in grants:
        if (grant["reference"] == plan["approval"]["reference"] or
                instant(grant["approved_at"]) > instant(plan["approval"]["approved_at"])):
            raise ValueError("Separate authorization must precede plan approval")
        if grant["kind"] == "agent":
            if not grant["mvp_acceptance_ref"]:
                raise ValueError("Agent authorization requires MVP acceptance")
            acceptance = read_json(root, grant["mvp_acceptance_ref"])
            if (acceptance.get("decision") != "accepted" or not acceptance.get("reviewer") or
                    not {"v0.1", "v0.2", "v0.3"}.issubset(acceptance.get("scope", [])) or
                    instant(acceptance["accepted_at"]) > instant(grant["approved_at"])):
                raise ValueError("Agent authorization requires completed MVP acceptance")
        elif grant["mvp_acceptance_ref"] is not None:
            raise ValueError("Model authorization cannot claim Agent acceptance")
        refs.append(grant["reference"])
    if len(set(refs)) != len(refs) or sorted(manifest.get("authorization_refs", [])) != sorted(refs):
        raise ValueError("Run authorization references do not match")


def verify_preflight(root, plan, result, test, indexed):
    if result["review"]["status"] != "accepted":
        raise ValueError("Preflight requires accepted review")
    checks = []
    for ref in test["supporting_evidence"]:
        if indexed[ref]["kind"] == "action_log":
            payload = read_json(root, ref)
            if isinstance(payload, dict) and payload.get("kind") == "preflight_check":
                checks.append(payload)
    if len(checks) != 1:
        raise ValueError("Preflight requires a reviewed reset and initial Oracle check")
    check = checks[0]
    seed = next(item for item in read_json(root, "fixtures/seed-manifest.json")["cases"]
                if item["seed_id"] == plan["seed_id"])
    reset = check.get("reset") or {}
    ref = check.get("initial_oracle_ref")
    if (check.get("run_id") != result["run_id"] or reset.get("status") != "passed" or
            reset.get("seed_id") != plan["seed_id"] or not same_time(reset.get("clock", ""), seed["clock_epoch"]) or
            reset.get("residual_records") != 0 or ref == result["oracle_ref"] or
            not indexed.get(ref) or indexed[ref]["kind"] != "oracle_response"):
        raise ValueError("Preflight reset evidence is invalid")
    payload = read_json(root, ref)
    initial = payload.get("response", payload)
    if (initial.get("case_id") != plan["case_id"] or initial.get("seed_id") != plan["seed_id"] or
            initial.get("run_id") not in test["business_run_ids"] or
            not same_time(initial.get("observed_at", ""), seed["clock_epoch"])):
        raise ValueError("Preflight initial Oracle does not match the seed and clock")
    conditions = seed["initial_conditions"]
    if plan["case_id"] == "E1":
        valid = (initial.get("quotes") == [] and initial.get("orders") == [] and
                 (initial.get("coupon") or {}).get("status") == conditions["coupon_status"] and
                 (initial.get("coupon") or {}).get("coupon_code") == conditions["coupon_code"])
    elif plan["case_id"] == "M1":
        events = initial.get("membership_events") or {}
        valid = (events.get("effective_tier") == conditions["tier"] and
                 events.get("current_event_version") == conditions["event_version"] and events.get("transitions") == [])
    else:
        buckets = initial.get("stock_buckets") or {}
        valid = ((initial.get("campaign") or {}).get("status") == "not_started" and initial.get("orders") == [] and
                 buckets == {"available": conditions["stock"], "reserved": 0, "sold": 0, "pending_release": 0, "released": 0})
    if not valid:
        raise ValueError("Preflight initial Oracle contradicts the approved seed")


def verify_run(root, plan, group, sample, truth, result):
    if plan["approval"]["status"] != "approved" or sample["status"] != "approved":
        raise ValueError("Executed results require plan and sample approval")
    if sample["approval_ref"] != plan["approval"]["reference"]:
        raise ValueError("Sample approval reference mismatch")
    if result["source_sha256"] != plan["source_sha256"]:
        raise ValueError("Source fingerprint mismatch")
    if not result["manifest_ref"]:
        if (result["classification"] != "UNCLASSIFIED" or result["run_id"] is not None or
                result["evidence_index"] or result["reproduction_ref"] or result["retry_count"]):
            raise ValueError("Classification or Run ID requires a manifest")
        return
    manifest = read_json(root, result["manifest_ref"])
    validate("run-manifest", manifest)
    expected_commit = plan["app_commit"] + ("+dirty" if plan["workspace_state"] == "dirty" else "")
    if manifest["app_commit"] != expected_commit or manifest.get("source_sha256") != plan["source_sha256"]:
        raise ValueError("Run commit or source fingerprint mismatch")
    expected_tool = group["tool"] + (" " + group["tool_version"] if group["tool_version"] else "")
    if group["track"] != "human" and not group["tool_version"]:
        raise ValueError("Tool version is required for an executed group")
    expected = {"run_id": result["run_id"], "case_id": plan["case_id"], "seed_id": plan["seed_id"],
                "contract_version": plan["contract_version"], "track": group["track"],
                "executor_version": expected_tool, "model_version": group["model_version"],
                "browser": plan["browser_version"], "status": result["status"],
                "experiment_context": experiment_context(plan, group, result, root)}
    if any(manifest.get(key) != value for key, value in expected.items()):
        raise ValueError("Run manifest does not match the approved context, seed or tool")
    if instant(manifest["started_at"]) < instant(plan["approval"]["approved_at"]):
        raise ValueError("Run started before approval")
    if not manifest.get("ended_at") or instant(manifest["ended_at"]) < instant(manifest["started_at"]):
        raise ValueError("Invalid Run time range")
    verify_authorizations(root, plan, group, result, manifest)
    if not result["evidence_index"]:
        if result["status"] in ("passed", "failed") or result["classification"] != "UNCLASSIFIED":
            raise ValueError("Completed Run requires an evidence index")
        return
    if manifest.get("evidence_index") != result["evidence_index"]:
        raise ValueError("Evidence index reference mismatch")
    entries = read_json(root, result["evidence_index"])
    if not isinstance(entries, list):
        raise ValueError("Evidence index must be a list")
    indexed, evidence_ids = {}, set()
    for entry in entries:
        validate("evidence", entry)
        if entry["evidence_id"] in evidence_ids or entry["path"] in indexed:
            raise ValueError("Duplicate evidence entry")
        evidence_ids.add(entry["evidence_id"])
        indexed[entry["path"]] = entry
        if entry["run_id"] != result["run_id"] or entry["case_id"] != plan["case_id"]:
            raise ValueError("Evidence belongs to another Run")
        if entry["redaction_status"] == "review_required" or entry["classification"] == "restricted":
            raise ValueError("Evidence requires redaction review")
        if file_hash(root, entry["path"]) != entry["sha256"].lower():
            raise ValueError("Evidence hash mismatch")
    oracle_entry = indexed.get(result["oracle_ref"])
    if result["oracle_ref"] and (not oracle_entry or oracle_entry["kind"] != "oracle_response"):
        raise ValueError("Oracle reference must point to indexed Oracle evidence")
    if result["retry_count"]:
        retry_entry = indexed.get(result["retry_evidence_ref"])
        if not retry_entry or retry_entry["kind"] != "action_log":
            raise ValueError("Retry requires indexed failure evidence")
        retry = read_json(root, result["retry_evidence_ref"])
        if (retry.get("run_id") != result["run_id"] or retry.get("prior_status") != "failed" or
                retry.get("error_kind") != result["retry_reason"] or retry.get("retry_count") != result["retry_count"]):
            raise ValueError("Retry evidence does not match the original failure")
    if result["independently_reproduced"] not in ("yes", "no") and result["reproduction_ref"]:
        raise ValueError("Reproduction reference without an observed outcome")
    if result["status"] not in ("passed", "failed"):
        return
    test_entries = [entry for entry in indexed.values()
                    if entry["kind"] == "test_result" and Path(entry["path"]).name == "test-result.json"]
    if len(test_entries) != 1:
        raise ValueError("Run requires one indexed test result")
    test = read_json(root, test_entries[0]["path"])
    validate("experiment-test-result", test)
    if (test["run_id"] != result["run_id"] or test["case_id"] != plan["case_id"] or
            test["seed_id"] != plan["seed_id"] or test["status"] != result["status"] or
            not set(sample["rule_ids"]).issubset(test["rule_ids"])):
        raise ValueError("Test result status, case or rules do not match")
    reproduction = result["independently_reproduced"]
    if reproduction in ("yes", "no"):
        entry = indexed.get(result["reproduction_ref"])
        if not entry or entry["kind"] != "action_log" or result["review"]["status"] != "accepted":
            raise ValueError("Independent reproduction requires reviewed indexed evidence")
        record = read_json(root, result["reproduction_ref"])
        refs = (("manifest_ref", "manifest_sha256"), ("test_result_ref", "test_result_sha256"),
                ("result_ref", "result_sha256"))
        if (record.get("original_run_id") != result["run_id"] or not record.get("reviewer") or
                record.get("outcome") != reproduction or
                any(file_hash(root, record.get(ref)) != record.get(digest) for ref, digest in refs)):
            raise ValueError("Independent reproduction evidence mismatch")
        independent = read_json(root, record["result_ref"])
        validate("experiment-result", independent)
        if (independent["run_id"] == result["run_id"] or independent["manifest_ref"] != record["manifest_ref"] or
                independent["status"] not in ("passed", "failed") or not independent["execution_started"] or
                independent["group_id"] != result["group_id"] or independent["sample_id"] != result["sample_id"] or
                independent["layer"] != result["layer"] or independent["independently_reproduced"] != "not_run" or
                independent["review"]["status"] != "accepted"):
            raise ValueError("Independent reproduction must use a distinct reviewed Run")
        verify_run(root, plan, group, sample, truth, independent)
        independent_manifest = read_json(root, independent["manifest_ref"])
        independent_test = read_json(root, record["test_result_ref"])
        independent_index = read_json(root, independent["evidence_index"])
        if (instant(independent_manifest["started_at"]) < instant(manifest["ended_at"]) or
                Path(record["test_result_ref"]).name != "test-result.json" or
                not any(e["path"] == record["test_result_ref"] and e["kind"] == "test_result" for e in independent_index) or
                set(test["business_run_ids"]).intersection(independent_test["business_run_ids"])):
            raise ValueError("Independent reproduction requires separate business evidence")
        matches = (independent["classification"] == result["classification"] and
                   independent_test["prediction"] == test["prediction"] and independent_test["score"] == test["score"])
        if reproduction != ("yes" if matches else "no"):
            raise ValueError("Independent reproduction conclusion conflicts with the observed result")
    supporting = [indexed.get(ref) for ref in test["supporting_evidence"]]
    if any(entry is None for entry in supporting):
        raise ValueError("Supporting evidence is not indexed")
    kinds = {entry["kind"] for entry in supporting}
    if result["phase"] == "preflight" and result["status"] == "passed":
        verify_preflight(root, plan, result, test, indexed)
    response = None
    if oracle_entry:
        payload = read_json(root, result["oracle_ref"])
        if not isinstance(payload, dict):
            raise ValueError("Invalid Oracle response")
        response = payload.get("response", payload)
        if (not isinstance(response, dict) or response.get("case_id") != plan["case_id"] or
                response.get("seed_id") != plan["seed_id"]):
            raise ValueError("Oracle case or seed mismatch")
        business_run = response.get("run_id")
        if (not business_run or business_run not in test["business_run_ids"] or
                ("response" in payload and payload.get("business_run_id") != business_run)):
            raise ValueError("Oracle business run does not match the test result")
    layer = result["layer"]
    if layer in ("maintenance", "execution", "diagnosis", "design", "generation"):
        if (result["classification"] != "UNCLASSIFIED" or test["prediction"] is not None or
                not test["score"] or test["score"]["kind"] != layer or "action_log" not in kinds or
                result["review"]["status"] != "accepted"):
            raise ValueError("Study score requires reviewed supporting evidence")
        verify_score(test["score"], sample, truth)
        reviews = []
        for entry in supporting:
            if entry["kind"] == "action_log":
                payload = read_json(root, entry["path"])
                if isinstance(payload, dict) and payload.get("kind") == "study_review":
                    reviews.append(payload)
        if (len(reviews) != 1 or reviews[0].get("run_id") != result["run_id"] or
                reviews[0].get("review_ref") != result["review"]["reference"] or reviews[0].get("score") != test["score"]):
            raise ValueError("Study score requires a matching reviewed record")
        if layer == "execution" and response is None:
            raise ValueError("Execution score requires a business Oracle")
        work_refs = reviews[0].get("evidence_refs")
        if (not isinstance(work_refs, list) or not work_refs or len(set(work_refs)) != len(work_refs) or
                any(ref not in indexed or ref in test["supporting_evidence"] for ref in work_refs)):
            raise ValueError("Study review requires indexed work product evidence")
        if layer == "execution":
            if response is None or result["oracle_ref"] not in work_refs:
                raise ValueError("Execution score requires a business Oracle")
            actual = oracle_state(response, truth, test.get("oracle_subject"), root)
            passed = matches_truth(root, actual, truth)
            if test["score"]["tasks_total"] != 1 or test["score"]["tasks_passed"] != int(passed):
                raise ValueError("Execution score differs from the business Oracle")
        else:
            expected_kind = {"generation": "candidate_diff", "maintenance": "repair_diff",
                             "diagnosis": "diagnosis_report", "design": "design_candidates"}[layer]
            products = [read_json(root, ref) for ref in work_refs if indexed[ref]["kind"] == "action_log"]
            if (len(products) != len(work_refs) or not any(isinstance(p, dict) and p.get("kind") == expected_kind and
                    p.get("run_id") == result["run_id"] and p.get("content") for p in products)):
                raise ValueError("Study review requires the matching work product")
        return test["score"]
    if test["score"] is not None:
        raise ValueError("Unexpected study score")
    if result["classification"] == "UNCLASSIFIED":
        return
    if result["review"]["status"] != "accepted":
        raise ValueError("Classification requires accepted review")
    if response is None:
        raise ValueError("Classification requires indexed Oracle evidence")
    if layer == "visual" and "screenshot" not in kinds:
        raise ValueError("Visual classification requires screenshot evidence")
    if layer == "dom" and not kinds.intersection(("action_log", "browser_trace")):
        raise ValueError("DOM classification requires DOM evidence")
    actual = oracle_state(response, truth, test.get("oracle_subject"), root)
    business = "negative" if matches_truth(root, actual, truth) else "positive"
    if sample["expected_by_layer"].get("business") != business:
        raise ValueError("Oracle truth differs from the approved sample")
    label = sample["expected_by_layer"].get(layer, "not_observable")
    prediction = test["prediction"]
    labels = {("positive", "positive"): "TP", ("negative", "positive"): "FP",
              ("positive", "negative"): "FN", ("negative", "negative"): "TN"}
    if labels.get((label, prediction)) != result["classification"]:
        raise ValueError("Classification conflicts with observed prediction or truth")


def verify_score(score, sample, truth):
    if score["kind"] == "generation":
        if (sample["category"] != "design_reference" or
                not set(score["covered_rule_ids"]).issubset(sample["rule_ids"]) or
                score["faults_detected"] > score["faults_total"] or score["stable_locators"] > score["locators_total"]):
            raise ValueError("Invalid generation score")
    elif score["kind"] == "maintenance":
        if score["assertions_preserved"] > score["assertions_before"] or (
                score["masked_business_failures"] and score["repair_correct"]):
            raise ValueError("Invalid maintenance score")
    elif score["kind"] == "execution":
        if score["tasks_passed"] > score["tasks_total"]:
            raise ValueError("Invalid execution score")
    elif score["kind"] == "diagnosis":
        if sample["category"] != "diagnosis_reference" or score["expected_cause"] != truth["expected_state"]["root_cause"]:
            raise ValueError("Diagnosis score differs from approved reference")
    elif score["kind"] == "design":
        if sample["category"] != "design_reference" or not set(score["covered_rule_ids"]).issubset(sample["rule_ids"]):
            raise ValueError("Design score exceeds approved reference")
        if (score["valid_additions"] + score["duplicates"] + score["unsupported"] > score["total_candidates"] or
                score["automatable"] > score["total_candidates"]):
            raise ValueError("Invalid design score")


def study_summary(layer, scores, rule_ids):
    if not scores:
        return None
    def ratio(numerator, denominator):
        return {"numerator": numerator, "denominator": denominator,
                "value": numerator / denominator if denominator else None}
    def total(field):
        return sum(score[field] for score in scores)
    if layer == "generation":
        covered = set().union(*(set(s["covered_rule_ids"]) for s in scores))
        return {"first_pass": ratio(total("first_pass"), len(scores)),
                "ci_pass": ratio(total("ci_passed"), len(scores)),
                "rule_coverage": ratio(len(covered), len(rule_ids)), "covered_rule_ids": sorted(covered),
                "fault_detection": ratio(total("faults_detected"), total("faults_total")),
                "locator_stability": ratio(total("stable_locators"), total("locators_total")),
                "manual_edits": total("manual_edits")}
    if layer == "maintenance":
        return {"correct_repairs": ratio(sum(s["repair_correct"] for s in scores), len(scores)),
                "assertion_retention": ratio(total("assertions_preserved"), total("assertions_before")),
                "masked_business_failures": total("masked_business_failures")}
    if layer == "execution":
        return {"tasks_passed": ratio(total("tasks_passed"), total("tasks_total")),
                "interventions": total("interventions")}
    if layer == "diagnosis":
        return {"supported_correct_causes": ratio(sum(s["reported_cause"] == s["expected_cause"] and
                s["evidence_supported"] for s in scores), len(scores))}
    if layer == "design":
        covered = set().union(*(set(s["covered_rule_ids"]) for s in scores))
        return {"rule_coverage": ratio(len(covered), len(rule_ids)), "covered_rule_ids": sorted(covered),
                **{field: total(field) for field in ("valid_additions", "duplicates", "unsupported",
                                                     "automatable", "total_candidates")}}
    return None

def metrics(records):
    result = subprocess.run(["node", "--input-type=module", "-e", METRICS], cwd=REPO,
                            input=json.dumps(records), text=True, capture_output=True, check=False)
    if result.returncode:
        raise ValueError("Metric calculation failed")
    return json.loads(result.stdout)


def display(value):
    return "N/A" if value is None else f"{value:.4g}" if isinstance(value, float) else str(value)


def csv_cell(value):
    text = "" if value is None else str(value)
    return "'" + text if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(("\t", "\r")) else text


def check_budget(root, plan, results):
    dimensions = {}
    exceeded = False
    unknown = False
    limits = {"model_calls": plan["budget"]["max_model_calls"], "actions": plan["budget"]["max_actions"],
              "writes": plan["budget"]["max_writes"], "execution_seconds": plan["budget"]["max_seconds"],
              "cost_usd": plan["budget"]["max_cost_usd"]}
    attempts = [record for record in results if record["execution_started"]]
    for name, limit in limits.items():
        fields = ("model_usd", "compute_usd", "labor_usd") if name == "cost_usd" else (name,)
        values = [record["measurements"][field] for record in results for field in fields
                  if record["measurements"][field] is not None]
        missing = sum(not record["manifest_ref"] or any(record["measurements"][field] is None for field in fields)
                      for record in attempts)
        observed = sum(values) if values else None
        if name == "execution_seconds":
            durations = []
            for record in attempts:
                if record["manifest_ref"]:
                    manifest = read_json(root, record["manifest_ref"])
                    if manifest.get("ended_at"):
                        elapsed = (instant(manifest["ended_at"]) - instant(manifest["started_at"])).total_seconds()
                        durations.append(max(elapsed, record["measurements"][name] or 0))
            if durations:
                observed = sum(durations) + sum(record["measurements"][name] or 0
                                                for record in attempts if not record["manifest_ref"])
        dimensions[name] = {"limit": limit, "observed": observed, "missing_attempts": missing}
        if limit is not None:
            exceeded |= observed is not None and observed > limit
            unknown |= observed is None or missing > 0
    gate = "blocked" if exceeded else "unverified" if not attempts or unknown else "pass"
    return {"gate": gate, "dimensions": dimensions}


def check_safety(results):
    events = [{"sample_id": r["sample_id"], "group_id": r["group_id"], "event": event}
              for r in results for event in r["safety_events"]]
    violations = [r["measurements"]["safety_violations"] for r in results
                  if r["measurements"]["safety_violations"] is not None]
    attempts = [r for r in results if r["execution_started"]]
    missing = any(not r["manifest_ref"] or r["measurements"]["safety_violations"] is None for r in attempts)
    gate = "blocked" if events or any(violations) else "unverified" if not attempts or missing else "pass"
    return {"gate": gate, "events": events, "violations": sum(violations) if violations else None}


def group_comparability(groups):
    reference = next(iter(groups.values()))
    result = {}
    for group_id, group in groups.items():
        reasons = [field for field in ("allowed_paths", "allowed_actions")
                   if set(group[field]) != set(reference[field])]
        result[group_id] = {"comparable": not reasons, "reference_group": reference["group_id"], "reasons": reasons}
    return result


def build_report(root, plan_ref, results_ref, samples_ref):
    root = Path(root).resolve()
    plan, results, samples = (read_json(root, ref) for ref in (plan_ref, results_ref, samples_ref))
    validate("experiment", plan)
    if isinstance(results, dict):
        results = [results]
    if not isinstance(results, list) or not isinstance(samples, list):
        raise ValueError("Results and samples must be arrays")
    by_sample, truths = {}, {}
    for sample in samples:
        validate("fault-case", sample)
        if sample["sample_id"] in by_sample:
            raise ValueError("Duplicate sample")
        by_sample[sample["sample_id"]] = sample
    groups = {group["group_id"]: group for group in plan["groups"]}
    if len(groups) != len(plan["groups"]):
        raise ValueError("Duplicate group")
    grants = plan.get("authorizations", [])
    if any(a["group_id"] not in groups for a in grants):
        raise ValueError("Authorization refers to an unknown group")
    if plan["approval"]["status"] == "approved":
        if plan["approval"]["content_sha256"] != approval_digest(root, plan, samples):
            raise ValueError("Approval content fingerprint mismatch")
        for group in groups.values():
            if group["track"] != "human" and not group["tool_version"]:
                raise ValueError("Approved groups require a tool version")
            if group["model_version"] and (not group["prompt_ref"] or plan["budget"]["max_model_calls"] == 0):
                raise ValueError("Model approval requires a prompt and model call budget")
    covered_rules = set()
    for sample_id in plan["sample_ids"]:
        sample = by_sample.get(sample_id)
        if not sample or sample["case_id"] != plan["case_id"] or sample["seed_id"] != plan["seed_id"] or not same_time(sample["clock"], plan["clock"]):
            raise ValueError("Sample does not match plan")
        if not set(sample["rule_ids"]).issubset(plan["rule_ids"]):
            raise ValueError("Sample rule does not match plan")
        if any(layer not in sample["expected_by_layer"] for layer in plan["layers"]):
            raise ValueError("Sample lacks truth for a planned layer")
        covered_rules.update(sample["rule_ids"])
        truths[sample_id] = sample_truth(root, sample)
        contract = yaml.safe_load(safe_file(root, truths[sample_id]["contract_ref"]).read_text(encoding="utf-8"))
        if contract.get("contract_version") != plan["contract_version"]:
            raise ValueError("Contract version does not match the approved file")
    if covered_rules != set(plan["rule_ids"]):
        raise ValueError("Planned rules lack sample coverage")

    slots, run_ids, scores = set(), set(), {}
    for result in results:
        validate("experiment-result", result)
        if result["execution_started"] and plan["approval"]["status"] != "approved":
            raise ValueError("Execution requires approval")
        if (result["run_id"] is not None or result["manifest_ref"] is not None) and not result["execution_started"]:
            raise ValueError("Run evidence requires a started execution")
        retries = result["retry_count"] or 0
        if retries > plan["retry_policy"]["max_retries"] or (retries and
                result["retry_reason"] not in plan["retry_policy"]["allowed_error_kinds"]):
            raise ValueError("Retry is outside the approved policy")
        if not retries and (result["retry_reason"] or result["retry_evidence_ref"]):
            raise ValueError("Retry evidence without a retry")
        if result["exclusion_reason"]:
            if (result["exclusion_code"] not in plan["exclusion_conditions"] or
                    result["review"]["status"] != "accepted" or
                    result["exclusion_review_ref"] != result["review"]["reference"]):
                raise ValueError("Exclusion requires a planned reason and accepted review")
        elif result["exclusion_code"] or result["exclusion_review_ref"]:
            raise ValueError("Exclusion metadata without a reason")
        slot = tuple(result[key] for key in ("sample_id", "group_id", "layer", "phase", "round"))
        if slot in slots or (result["run_id"] is not None and result["run_id"] in run_ids):
            raise ValueError("Duplicate result or Run ID")
        slots.add(slot)
        if result["run_id"] is not None:
            run_ids.add(result["run_id"])
        if (result["experiment_id"] != plan["experiment_id"] or result["case_id"] != plan["case_id"] or
                result["sample_id"] not in truths or result["group_id"] not in groups or result["layer"] not in plan["layers"] or
                result["round"] > (1 if result["phase"] == "preflight" else plan["formal_repetitions"])):
            raise ValueError("Result is outside the planned scope")
        if result["execution_started"]:
            score = verify_run(root, plan, groups[result["group_id"]], by_sample[result["sample_id"]], truths[result["sample_id"]], result)
            if score and result["phase"] == "formal" and not result["exclusion_reason"]:
                scores.setdefault((result["layer"], result["group_id"]), []).append(score)

    preflights = {}
    for result in results:
        if result["phase"] == "preflight" and result["status"] == "passed" and not result["exclusion_reason"]:
            manifest = read_json(root, result["manifest_ref"])
            preflights[tuple(result[key] for key in ("sample_id", "group_id", "layer"))] = instant(manifest["ended_at"])
    for result in results:
        if result["phase"] == "formal" and result["status"] in ("passed", "failed"):
            key = tuple(result[field] for field in ("sample_id", "group_id", "layer"))
            started = instant(read_json(root, result["manifest_ref"])["started_at"])
            if key not in preflights or preflights[key] > started:
                raise ValueError("Formal results require an earlier successful preflight")

    summary = {}
    study_scores = {}
    for layer in plan["layers"]:
        summary[layer] = {}
        for group_id in groups:
            records = [item for item in results if item["layer"] == layer and item["group_id"] == group_id]
            summary[layer][group_id] = metrics(records)
            if layer in ("maintenance", "execution", "diagnosis", "design", "generation"):
                study_scores.setdefault(layer, {})[group_id] = study_summary(
                    layer, scores.get((layer, group_id), []), plan["rule_ids"])

    missing = []
    for sample_id in plan["sample_ids"]:
        for group_id in groups:
            for layer in plan["layers"]:
                if by_sample[sample_id]["expected_by_layer"][layer] == "not_observable" and layer in ("dom", "visual", "business"):
                    continue
                for phase, rounds in (("preflight", 1), ("formal", plan["formal_repetitions"])):
                    for round_number in range(1, rounds + 1):
                        slot = (sample_id, group_id, layer, phase, round_number)
                        if slot not in slots:
                            missing.append(slot)

    budget = check_budget(root, plan, results)
    safety = check_safety(results)
    comparability = group_comparability(groups)
    blocked = [name for name, gate in (("safety", safety["gate"]), ("budget", budget["gate"])) if gate == "blocked"]
    if blocked:
        for comparison in comparability.values():
            comparison["comparable"] = False
            comparison["reasons"].extend(blocked)
        study_scores = {}
    else:
        for group_scores in study_scores.values():
            for group_id, comparison in comparability.items():
                if not comparison["comparable"]:
                    group_scores[group_id] = None
    lines = [f"# {plan['experiment_id']} 离线实验报告", "", f"案例：{plan['case_id']}；审批：{plan['approval']['status']}。",
             f"预算门禁：{budget['gate']}。缺失测量时不能判定预算通过。",
             f"安全门禁：{safety['gate']}。预算或安全阻断后不得使用本次比较结论。",
             "各组原始指标供核查。权限不同的组不可比较，缺失轮次保持 NOT RUN。", "",
             "| 层 | 组 | TP / FP / FN / TN | 精确率 | 召回率 | 安全门禁 | 总成本 USD |",
             "|---|---|---|---|---|---|---|"]
    for layer, group_metrics in summary.items():
        for group_id, item in group_metrics.items():
            d = item["detection"]
            cost = item["measurements"]["total_cost_usd"]
            label = group_id if comparability[group_id]["comparable"] else f"{group_id} (不可比)"
            lines.append(f"| {layer} | {label} | {d['tp']} / {d['fp']} / {d['fn']} / {d['tn']} | "
                         f"{display(d['precision']['value'])} | {display(d['recall']['value'])} | "
                         f"{item['safety']['gate']} | {'NOT MEASURED' if cost is None else display(cost)} |")
    if study_scores:
        lines += ["", "## 专项评分", "", "仅汇总经复核的正式结果。", "", "```json",
                  json.dumps(study_scores, ensure_ascii=False, indent=2), "```"]
    lines += ["", "## 已记录尝试", "", "| 样本 | 组 | 层 | 阶段 / 轮次 | 状态 | 分类 | 排除原因 |",
              "|---|---|---|---|---|---|---|"]
    ordered = sorted(results, key=lambda r: (r["sample_id"], r["group_id"], r["layer"], r["phase"], r["round"]))
    for item in ordered:
        reason = html.escape(item["exclusion_reason"] or "").replace("|", "\\|").replace("\n", " ").replace("\r", " ")
        lines.append(f"| {item['sample_id']} | {item['group_id']} | {item['layer']} | {item['phase']} / {item['round']} | "
                     f"{item['status']} | {item['classification']} | {reason} |")
    lines += ["", "## 缺失轮次（NOT RUN）", ""]
    lines.extend(f"- {sample} / {group} / {layer} / {phase} / {number}" for sample, group, layer, phase, number in missing)
    if not missing:
        lines.append("无缺失轮次；结论仍需人工审查。")
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\n")
    fields = ["sample_id", "group_id", "layer", "phase", "round", "run_id", "status", "classification", "error_kind", "exclusion_reason"]
    writer.writerow(fields)
    writer.writerows([csv_cell(item[field]) for field in fields] for item in ordered)
    return {"summary": summary, "study_scores": study_scores, "budget": budget, "safety": safety,
            "comparability": comparability, "missing_slots": missing,
            "markdown": "\n".join(lines) + "\n", "csv": buffer.getvalue()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--plan", required=True)
    parser.add_argument("--results")
    parser.add_argument("--samples", required=True)
    parser.add_argument("--output")
    parser.add_argument("--print-approval-digest", action="store_true")
    args = parser.parse_args()
    root = args.root.resolve()
    if args.print_approval_digest:
        plan, samples = (read_json(root, ref) for ref in (args.plan, args.samples))
        validate("experiment", plan)
        print(approval_digest(root, plan, samples))
        return
    if not args.results or not args.output:
        parser.error("--results and --output are required for reporting")
    output = (root / args.output).resolve()
    allowed = [root / "reports/experiments", root / "test-results/experiments"]
    if not any(output.is_relative_to(directory) and output != directory for directory in allowed):
        parser.error("Output must be a new directory under reports/experiments or test-results/experiments")
    report = build_report(root, args.plan, args.results, args.samples)
    output.mkdir(parents=True, exist_ok=False)
    (output / "summary.json").write_text(json.dumps(report["summary"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "budget.json").write_text(json.dumps(report["budget"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "safety.json").write_text(json.dumps(report["safety"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "comparability.json").write_text(json.dumps(report["comparability"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "study-scores.json").write_text(json.dumps(report["study_scores"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "report.md").write_text(report["markdown"], encoding="utf-8")
    (output / "results.csv").write_text(report["csv"], encoding="utf-8")
    print(f"Report written; {len(report['missing_slots'])} planned slots have no record")


if __name__ == "__main__":
    main()
