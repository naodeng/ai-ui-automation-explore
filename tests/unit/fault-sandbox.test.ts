import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { applyFault, faultDefinitions } from "../../experiments/exp-02-test-maintenance/fault-sandbox.mjs";

test("each isolated fault changes only its declared source and rejects an ambiguous patch", async () => {
  for (const fault of Object.values(faultDefinitions)) {
    const source = await readFile(fault.file, "utf8");
    const changed = applyFault(fault.id, source);
    assert.notEqual(changed, source);
    assert.throws(() => applyFault(fault.id, changed), /exactly once/);
    assert.throws(() => applyFault(fault.id, `${source}\n${source}`), /exactly once/);
  }
  assert.throws(() => applyFault("../E1", ""), /Unknown fault/);
});

test("UI variants apply their declared patches without mutating source inputs", async () => {
  const { applyUiVariant, uiVariantDefinitions } = await import("../../experiments/exp-02-test-maintenance/fault-sandbox.mjs");
  for (const variant of Object.values(uiVariantDefinitions)) {
    const files = Object.fromEntries(await Promise.all(variant.patches.map(async ({ file }) => [file, await readFile(file, "utf8")])));
    const original = { ...files };
    const changed = applyUiVariant(variant.id, files);
    assert.deepEqual(files, original);
    for (const { file } of variant.patches) assert.notEqual(changed[file], original[file]);
    assert.throws(() => applyUiVariant(variant.id, changed), /exactly once/);
  }
  assert.throws(() => applyUiVariant("unknown", {}), /Unknown UI variant/);
});
