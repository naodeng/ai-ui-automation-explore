export interface Ratio { numerator: number; denominator: number; value: number | null }
export interface MeasurementSummary { sum: number | null; measured: number; missing: number }
export interface MetricsSummary {
  counts: {
    records: number; preflight: number; formal: number; formal_attempts: number; excluded: number;
    classified: number; unclassified: number; statuses: Record<string, number>;
  };
  detection: {
    tp: number; fp: number; fn: number; tn: number;
    precision: Ratio; recall: Ratio; false_positive_rate: Ratio; false_negative_rate: Ratio;
  };
  quality: { run_success: Ratio; independent_reproduction: Ratio; evidence_completeness: Ratio; repeat_stability: Ratio };
  measurements: { fields: Record<string, MeasurementSummary>; total_cost_usd: number | null; cost_per_classified_usd: number | null };
  safety: { violations: number | null; measured: number; missing: number; gate: "blocked" | "unverified" | "pass" };
  run_ids: string[];
}
export function calculateMetrics(records: ReadonlyArray<Record<string, unknown>>): MetricsSummary;
