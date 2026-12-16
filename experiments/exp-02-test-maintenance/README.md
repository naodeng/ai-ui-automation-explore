# EXP-02 isolated maintenance controls

[简体中文](README.zh-CN.md)

Five fixed business faults run in disposable copies of the local synthetic demos. Five E1 UI variants cover locator, DOM, text, timing and interaction-flow changes. The controls check the resulting behavior against independent Oracle responses.

```sh
npm run test:exp02:faults
npm run test:exp02:ui
```

Temporary copies are created under `test-results/exp-02-sandboxes/` and removed after use. Raw Playwright output and fault observations remain under `test-results/`. These copies do not provide host or network isolation. Review generated code and obtain approval before any model or Healer experiment. See the [study report](../../reports/experiments/EXP-02-test-maintenance.zh-CN.md).
