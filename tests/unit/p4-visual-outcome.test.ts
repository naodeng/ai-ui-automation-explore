import assert from "node:assert/strict";
import test from "node:test";
import { evaluateVisualAssertion } from "../p4/visual-outcome.ts";

test("a true visual judgment is a pass", async () => {
  assert.deepEqual(await evaluateVisualAssertion(async () => true), {
    status: "PASS",
    outcome: { status: "PASS" },
  });
});

test("a false visual judgment remains a candidate", async () => {
  assert.deepEqual(await evaluateVisualAssertion(async () => false), {
    status: "CANDIDATE",
    outcome: {
      status: "CANDIDATE",
      message: "The visual assertion returned false; independent review is required.",
    },
  });
});

test("an inference failure is recorded as an error and preserved for rethrow", async () => {
  const error = new Error("provider unavailable");
  const result = await evaluateVisualAssertion(async () => { throw error; });

  assert.deepEqual(result.outcome, {
    status: "ERROR",
    message: "Midscene inference failed; inspect the Playwright error output.",
  });
  if (result.status === "ERROR") assert.strictEqual(result.error, error);
  else assert.fail("Expected an inference error outcome.");
});
