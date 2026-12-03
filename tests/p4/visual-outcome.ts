export type VisualOutcome =
  | { status: "PASS" }
  | { status: "CANDIDATE"; message: string };

export function classifyAiAssertResult(result: unknown): VisualOutcome {
  // Midscene 1.18.3 resolves undefined on success when keepRawResponse is false.
  if (result === undefined) return { status: "PASS" };

  if (typeof result === "object" && result !== null && "pass" in result) {
    const assertion = result as { pass?: unknown; message?: unknown };
    if (assertion.pass === true) return { status: "PASS" };
    return {
      status: "CANDIDATE",
      message: typeof assertion.message === "string"
        ? assertion.message
        : "Midscene returned a non-passing visual assertion.",
    };
  }

  return { status: "CANDIDATE", message: "Midscene returned an unrecognized assertion result." };
}
