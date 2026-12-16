import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";

const root = new URL("../../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

export async function loadGenerationTask(caseId) {
  const tasks = JSON.parse(await read("experiments/exp-01-test-generation/tasks.json"));
  const task = tasks.find((entry) => entry.case_id === caseId);
  if (!task) throw new Error("Unknown generation task");
  const contract = parse(await read(`contracts/cases/${caseId}.yaml`));
  const seeds = JSON.parse(await read("fixtures/seed-manifest.json"));
  const seed = seeds.cases.find((entry) => entry.case_id === caseId);
  const rule = contract.rules.find((entry) => entry.id === task.rule_id);
  const url = new URL(task.entry_url);
  if (contract.status !== "approved_for_demo" || contract.case_id !== caseId || !seed || !rule ||
      url.protocol !== "http:" || url.hostname !== "127.0.0.1" || url.username || url.password || url.search || url.hash) {
    throw new Error("Generation task does not match an approved local case");
  }
  return {
    case_id: caseId, rule_id: rule.id, seed_id: seed.seed_id, clock: seed.clock_epoch,
    contract_version: contract.contract_version, entry_url: task.entry_url,
    brief: task.brief, rule: { id: rule.id, statement: rule.statement, oracle: rule.oracle },
    oracle: task.oracle, acceptance: task.acceptance,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(await loadGenerationTask(process.argv[2]), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
