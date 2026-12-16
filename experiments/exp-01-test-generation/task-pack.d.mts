export interface GenerationTask {
  case_id: string;
  rule_id: string;
  seed_id: string;
  clock: string;
  contract_version: string;
  entry_url: string;
  brief: string;
  rule: { id: string; statement: string; oracle: string };
  oracle: string;
  acceptance: string[];
}
export function loadGenerationTask(caseId: string): Promise<GenerationTask>;
