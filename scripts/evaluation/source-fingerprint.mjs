import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Include tracked, modified and non-ignored untracked execution inputs.
export function sourceFingerprint(root = process.cwd()) {
  const paths = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--",
    "demos/", "contracts/", "fixtures/", "tests/", "scripts/", "experiments/", "package.json", "package-lock.json",
    "playwright*.config.ts", "tsconfig.json", "requirements-dev.txt", ".gitignore"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
  const hash = createHash("sha256");
  for (const path of [...new Set(paths)].sort()) {
    hash.update(`${Buffer.byteLength(path)}:${path}:`);
    let stat;
    try { stat = lstatSync(join(root, path)); }
    catch (error) {
      if (error.code !== "ENOENT") throw error;
      hash.update("deleted;");
      continue;
    }
    if (!stat.isFile()) throw new Error(`Unsupported source entry: ${path}`);
    const bytes = readFileSync(join(root, path));
    hash.update(`file:${bytes.length}:`);
    hash.update(bytes);
  }
  return hash.digest("hex");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(sourceFingerprint());
}
