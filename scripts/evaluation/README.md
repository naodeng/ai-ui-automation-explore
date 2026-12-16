# Evaluation tools

Local tools validate evidence and prepare offline reports. They do not run models, grant permissions, or execute formal studies.

- `update-baseline-inventory.mjs --check` lists Playwright tests without starting demos and compares them with `fixtures/baseline-tests.json`. Review intentional test changes before using `--write`.
- `export-ci-evidence.mjs --session <id> --require-runs` checks the inventory, indexed artifact hashes, and rule-specific Oracle coverage. Only allowlisted metadata is exported. Raw evidence stays local.
- `report.py --print-approval-digest` binds the plan to selected inputs and approval records. The report command validates recorded runs and writes metrics, safety, budget, comparability, and study scores to a new output directory.
- `source-fingerprint.mjs` fingerprints tracked and unignored execution inputs. Capture it at execution time.
- `calculate-metrics.mjs` and `load-sample.mjs` provide metric calculation and local synthetic sample loading.

See [the experiment protocol](../../docs/evaluation/EXPERIMENT_PROTOCOL.zh-CN.md) and [quality gates](../../docs/quality/QUALITY_GATES.zh-CN.md) for scope and evidence requirements.
