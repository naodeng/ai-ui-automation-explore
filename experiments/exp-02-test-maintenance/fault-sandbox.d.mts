export interface FaultDefinition {
  id: string;
  caseId: string;
  ruleId: string;
  file: string;
  before: string;
  after: string;
}
export const faultDefinitions: Record<string, FaultDefinition>;
export function applyFault(id: string, source: string): string;
export function startFaultSandbox(id: string, variant?: "baseline" | "fault"): Promise<{
  baseURL: string;
  token: string | null;
  stop: () => Promise<void>;
}>;

export interface UiVariantDefinition { id: string; patches: Array<{ file: string; before: string; after: string }> }
export const uiVariantDefinitions: Record<string, UiVariantDefinition>;
export function applyUiVariant(id: string, files: Record<string, string>): Record<string, string>;
export function startUiSandbox(id: string): ReturnType<typeof startFaultSandbox>;
