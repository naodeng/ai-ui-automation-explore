import assert from "node:assert/strict";
import test from "node:test";
import { classifyAiAssertResult } from "../p4/visual-outcome.ts";

test("a successful Midscene assertion with keepRawResponse false is a pass", () => {
  assert.deepEqual(classifyAiAssertResult(undefined), { status: "PASS" });
});

test("an explicit passing result is a pass", () => {
  assert.deepEqual(classifyAiAssertResult({ pass: true }), { status: "PASS" });
});

test("a failed result remains a candidate for independent review", () => {
  assert.deepEqual(classifyAiAssertResult({ pass: false, message: "not readable" }), {
    status: "CANDIDATE",
    message: "not readable",
  });
});
