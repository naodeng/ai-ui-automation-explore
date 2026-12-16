import { readFile } from "node:fs/promises";

const fixtures = new URL("../../fixtures/experiments/", import.meta.url);

async function readFixture(name) {
  return JSON.parse(await readFile(new URL(name, fixtures), "utf8"));
}

export async function loadExperimentSample(sampleId) {
  if (!/^[EMS][0-9]-F[0-9]{2}$/.test(sampleId)) throw new Error("Invalid sample ID");
  const [definitions, truth, observations] = await Promise.all([
    readFixture("fault-cases.json"), readFixture("truth.json"), readFixture("observations.json"),
  ]);
  const definition = definitions.find((entry) => entry.sample_id === sampleId);
  if (!definition || !truth[sampleId] || !observations[sampleId]) throw new Error("Unknown sample ID");
  return { definition, truth: truth[sampleId], observation: observations[sampleId] };
}

function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function renderExperimentSample(observation) {
  if (!/^#[a-z][a-z0-9-]*$/.test(observation.selector) || typeof observation.display !== "string") {
    throw new Error("Invalid sample observation");
  }
  const content = `<span id="${observation.selector.slice(1)}">${escapeHtml(observation.display)}</span>`;
  const body = observation.nested ? `<section><div>${content}</div></section>` : content;
  const overlay = observation.occluded ? '<div class="overlay" aria-hidden="true"></div>' : "";
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
    body { font: 20px system-ui; margin: 32px; } main { position: relative; width: 360px; padding: 20px; border: 1px solid #888; }
    .overlay { position: absolute; inset: 0; background: #333; }
    </style></head><body><main>${body}${overlay}</main></body></html>`;
}
