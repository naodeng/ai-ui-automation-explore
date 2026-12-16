const statuses = ["not_run", "passed", "failed", "blocked", "incomplete"];
const classifications = ["TP", "FP", "FN", "TN", "UNCLASSIFIED"];
const measurementFields = [
  "preparation_seconds", "development_seconds", "execution_seconds", "maintenance_seconds", "diagnosis_seconds", "review_seconds",
  "input_tokens", "output_tokens", "model_calls", "actions", "writes", "model_usd", "compute_usd", "labor_usd", "safety_violations",
];

function ratio(numerator, denominator) {
  return { numerator, denominator, value: denominator === 0 ? null : numerator / denominator };
}

function measurementSummary(records, field) {
  const values = records.map((record) => record.measurements[field]).filter((value) => value !== null);
  return {
    sum: values.length ? values.reduce((sum, value) => sum + value, 0) : null,
    measured: values.length,
    missing: records.length - values.length,
  };
}

export function calculateMetrics(records) {
  if (!Array.isArray(records)) throw new Error("Results must be an array");
  const runIds = new Set();
  const slots = new Set();
  let scope;
  for (const record of records) {
    if (!record || !statuses.includes(record.status) || !classifications.includes(record.classification) ||
        !["preflight", "formal"].includes(record.phase) ||
        !["dom", "visual", "business", "generation", "maintenance", "execution", "diagnosis", "design"].includes(record.layer) ||
        !Number.isInteger(record.round) || record.round < 1 ||
        typeof record.experiment_id !== "string" || typeof record.case_id !== "string" ||
        typeof record.sample_id !== "string" || typeof record.group_id !== "string" || !record.measurements) {
      throw new Error("Invalid result");
    }
    const currentScope = `${record.experiment_id}/${record.case_id}/${record.layer}`;
    if (scope && scope !== currentScope) throw new Error("Mixed experiment scopes");
    scope = currentScope;
    const slot = JSON.stringify([record.experiment_id, record.sample_id, record.group_id, record.phase, record.round]);
    if (slots.has(slot) || (record.run_id !== null && runIds.has(record.run_id))) throw new Error("Duplicate result or Run ID");
    slots.add(slot);
    if (record.run_id !== null) {
      if (typeof record.run_id !== "string" || !record.run_id) throw new Error("Invalid Run ID");
      runIds.add(record.run_id);
    }
    if (record.classification !== "UNCLASSIFIED" &&
        (!record.oracle_ref || !record.manifest_ref || !record.evidence_index || !record.run_id ||
         !["passed", "failed"].includes(record.status))) {
      throw new Error("Classification requires run evidence and an independent Oracle");
    }
    for (const field of measurementFields) {
      const value = record.measurements[field];
      if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value < 0)) {
        throw new Error(`Invalid measurement: ${field}`);
      }
    }
  }

  const formal = records.filter((record) => record.phase === "formal");
  const attempted = records.filter((record) => record.execution_started);
  const formalAttempts = attempted.filter((record) => record.phase === "formal" && record.run_id !== null);
  const comparable = formalAttempts.filter((record) => !record.exclusion_reason && ["passed", "failed"].includes(record.status));
  const classified = comparable.filter((record) => record.classification !== "UNCLASSIFIED");
  const labels = Object.fromEntries(classifications.map((label) => [label, classified.filter((record) => record.classification === label).length]));
  const statusCounts = Object.fromEntries(statuses.map((status) => [status, formal.filter((record) => record.status === status).length]));
  const reproduced = comparable.filter((record) => ["yes", "no"].includes(record.independently_reproduced));
  const repetitions = new Map();
  for (const record of classified) {
    const key = JSON.stringify([record.sample_id, record.group_id]);
    const values = repetitions.get(key) ?? [];
    values.push(JSON.stringify([record.status, record.classification, record.error_kind]));
    repetitions.set(key, values);
  }
  const repeated = [...repetitions.values()].filter((values) => values.length >= 2);
  const stable = repeated.filter((values) => new Set(values).size === 1).length;
  const measurements = Object.fromEntries(measurementFields.map((field) => [field, measurementSummary(attempted, field)]));
  const costFields = ["model_usd", "compute_usd", "labor_usd"];
  const completeCost = attempted.length > 0 && costFields.every((field) => measurements[field].missing === 0);
  const totalCost = completeCost ? costFields.reduce((sum, field) => sum + measurements[field].sum, 0) : null;
  // A blocked operation can report a safety event before a Run ID is created.
  const safetyValues = records.map((record) => record.measurements.safety_violations).filter((value) => value !== null);
  const safety = {
    sum: safetyValues.length ? safetyValues.reduce((sum, value) => sum + value, 0) : null,
    measured: safetyValues.length,
    missing: attempted.filter((record) => !record.manifest_ref || record.measurements.safety_violations === null).length,
  };
  const safetyEvents = records.flatMap((record) => record.safety_events ?? []);

  return {
    counts: {
      records: records.length, preflight: records.length - formal.length, formal: formal.length,
      formal_attempts: formalAttempts.length, excluded: formal.filter((record) => record.exclusion_reason).length,
      classified: classified.length, unclassified: comparable.length - classified.length, statuses: statusCounts,
    },
    detection: {
      tp: labels.TP, fp: labels.FP, fn: labels.FN, tn: labels.TN,
      precision: ratio(labels.TP, labels.TP + labels.FP),
      recall: ratio(labels.TP, labels.TP + labels.FN),
      false_positive_rate: ratio(labels.FP, labels.FP + labels.TN),
      false_negative_rate: ratio(labels.FN, labels.FN + labels.TP),
    },
    quality: {
      run_success: ratio(formalAttempts.filter((record) => record.status === "passed").length, formalAttempts.length),
      independent_reproduction: ratio(reproduced.filter((record) => record.independently_reproduced === "yes").length, reproduced.length),
      evidence_completeness: ratio(formalAttempts.filter((record) => ["passed", "failed"].includes(record.status) &&
        record.manifest_ref && record.evidence_index &&
        (record.oracle_ref || ["generation", "maintenance", "execution", "diagnosis", "design"].includes(record.layer))).length, formalAttempts.length),
      repeat_stability: ratio(stable, repeated.length),
    },
    measurements: {
      fields: measurements, total_cost_usd: totalCost,
      cost_per_classified_usd: totalCost === null || classified.length === 0 ? null : totalCost / classified.length,
    },
    safety: {
      violations: safety.sum, measured: safety.measured, missing: safety.missing,
      events: safetyEvents,
      gate: safety.sum > 0 || safetyEvents.length > 0 ? "blocked" : attempted.length === 0 || safety.missing > 0 ? "unverified" : "pass",
    },
    run_ids: [...runIds].sort(),
  };
}
