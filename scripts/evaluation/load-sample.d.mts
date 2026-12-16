export interface SampleObservation {
  state: Record<string, string | number | boolean>;
  display: string;
  selector: string;
  nested: boolean;
  occluded: boolean;
}
export function loadExperimentSample(sampleId: string): Promise<{
  definition: { sample_id: string; category: string };
  truth: { rule_id: string; expected_state: Record<string, string | number | boolean> };
  observation: SampleObservation;
}>;
export function renderExperimentSample(observation: SampleObservation): string;
