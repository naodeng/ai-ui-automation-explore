import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const repositoryRoot = process.cwd();
const playwrightSpecDirectories = ["tests/e1", "tests/m1", "tests/s1", "tests/p4"];
const playwrightSpecs = playwrightSpecDirectories.flatMap((directory) =>
  readdirSync(join(repositoryRoot, directory))
    .filter((filename) => filename.endsWith(".spec.ts"))
    .map((filename) => join(repositoryRoot, directory, filename)),
);

test("Playwright specs keep generated artifacts out of the curated evidence directory", () => {
  for (const specPath of playwrightSpecs) {
    const source = readFileSync(specPath, "utf8");
    assert.doesNotMatch(source, /["'`][^"'`]*evidence\//, `${specPath} contains a persistent evidence path`);
  }
});
