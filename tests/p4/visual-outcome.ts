export type VisualOutcome =
  | { status: "PASS" }
  | { status: "CANDIDATE"; message: string }
  | { status: "ERROR"; message: string };

export type VisualEvaluation =
  | { status: "PASS"; outcome: { status: "PASS" } }
  | { status: "CANDIDATE"; outcome: { status: "CANDIDATE"; message: string } }
  | { status: "ERROR"; outcome: { status: "ERROR"; message: string }; error: unknown };

export async function evaluateVisualAssertion(
  assertion: () => Promise<boolean>,
): Promise<VisualEvaluation> {
  try {
    const passed = await assertion();
    return passed
      ? { status: "PASS", outcome: { status: "PASS" } }
      : {
        status: "CANDIDATE",
        outcome: {
          status: "CANDIDATE",
          message: "The visual assertion returned false; independent review is required.",
        },
      };
  } catch (error) {
    return {
      status: "ERROR",
      outcome: {
        status: "ERROR",
        message: "Midscene inference failed; inspect the Playwright error output.",
      },
      error,
    };
  }
}
