import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { sourceFingerprint } from "../../scripts/evaluation/source-fingerprint.mjs";

test("source fingerprint includes tracked and untracked source changes", () => {
  const root = mkdtempSync(join(tmpdir(), "source-fingerprint-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: root });
    mkdirSync(join(root, "demos"));
    writeFileSync(join(root, "demos", "app.js"), "one");
    execFileSync("git", ["add", "demos/app.js"], { cwd: root });
    const initial = sourceFingerprint(root);
    writeFileSync(join(root, "demos", "app.js"), "two");
    const modified = sourceFingerprint(root);
    assert.notEqual(initial, modified);
    writeFileSync(join(root, "demos", "new.js"), "three");
    const withNewFile = sourceFingerprint(root);
    assert.notEqual(modified, withNewFile);
    writeFileSync(join(root, "notes.md"), "unrelated");
    assert.equal(withNewFile, sourceFingerprint(root));
    mkdirSync(join(root, "contracts"));
    writeFileSync(join(root, "contracts", "case.schema.json"), "{}");
    assert.notEqual(withNewFile, sourceFingerprint(root));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
