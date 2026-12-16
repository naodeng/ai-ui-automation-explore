# EXP-01 test generation preparation

[简体中文](README.zh-CN.md)

This directory contains three proposed task packets and deterministic Playwright controls for E1-R01, M1-R02 and S1-R01. The controls check live synthetic Oracle responses. They are reference checks, not timed human work or model results.

```sh
node experiments/exp-01-test-generation/task-pack.mjs E1
node experiments/exp-01-test-generation/task-pack.mjs M1
node experiments/exp-01-test-generation/task-pack.mjs S1
npm run test:exp01:control
```

The controls start local demos and write ignored artifacts under `test-results/exp-01-control/`. Do not expose the controls or existing tests to participants. The packet command does not enforce filesystem or network isolation.

Task inputs and the scoring rubric remain subject to human review. Model/provider access, data handling, permissions and budgets require separate approval. Human timings, model runs, fault detection and CI usability measurements are **NOT RUN**. See the [study report](../../reports/experiments/EXP-01-test-generation.zh-CN.md) for the proposed protocol and evidence.
