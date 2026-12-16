export interface CiEvidenceRun {
  case_id: string;
  run_id: string;
  test_id: string;
  project: string;
  seed_id: string;
  app_commit: string;
  source_sha256: string;
  status: string;
  started_at: string;
  ended_at: string;
  rule_ids: string[];
  location: { file: string; line: number } | null;
}

export function buildCiEvidenceSummary(rootDir: string, sessionId: string, requireComplete?: boolean): Promise<{
  version: number; session_id: string; complete: boolean; missing_tests: string[]; runs: CiEvidenceRun[];
}>;
