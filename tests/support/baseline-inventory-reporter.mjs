import { relative, sep } from "node:path";
import { ruleIdsFromAnnotations } from "../../scripts/playwright-evidence.mjs";

export default class BaselineInventoryReporter {
  onBegin(config, suite) {
    const root = process.cwd();
    const entries = suite.allTests().map((test) => {
      const file = relative(root, test.location.file).split(sep).join("/");
      const match = /^tests\/(e1|m1|s1)\//.exec(file);
      const project = test.parent.project()?.name;
      if (!match || !["api", "ui"].includes(project)) throw new Error("Unexpected baseline test");
      const caseId = match[1].toUpperCase();
      return { case_id: caseId, project, test_id: test.id, rule_ids: ruleIdsFromAnnotations(caseId, test.annotations), file };
    });
    process.stdout.write(JSON.stringify(entries) + "\n");
  }
}
