import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { localBrowser, Stagehand } from '@browserbasehq/stagehand';

const root = '/private/tmp/stagehand-m1-20261207';
const evidenceDir = `${root}/evidence`;
const baseUrl = 'http://127.0.0.1:4180';
const browser = await localBrowser.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  userDataDir: `${root}/chrome-profile`,
  preserveUserDataDir: false,
  viewport: { width: 1440, height: 1000 },
});
let stagehand;
try {
  stagehand = await Stagehand.create({ browser, cache: false });
  await browser.context.setDomainPolicy({ allowedDomains: ['127.0.0.1'] });
  const page = (await browser.context.pages())[0];
  assert.ok(page, 'local Chrome has an initial page');
  await page.goto(`${baseUrl}/`);
  await page.locator('#member-tier').innerText();
  const seedRunId = await page.locator('#footer-run-id').innerText();
  const before = await page.snapshot();
  const seedTier = await page.locator('#member-tier').innerText();
  const oldSessionBefore = await page.locator('#old-session').innerText();

  await page.locator('[data-scenario="gold_to_silver"]').click();
  const deadline = Date.now() + 10000;
  let effectiveTier = '';
  while (Date.now() < deadline) {
    effectiveTier = (await page.locator('#member-tier').innerText()).trim();
    if (effectiveTier === 'Silver') break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert.equal(effectiveTier, 'Silver', 'fixture scenario reaches Silver');
  const runId = await page.locator('#footer-run-id').innerText();
  const oldSessionAfter = await page.locator('#old-session').innerText();
  const authorizationText = await page.locator('#oracle-authorization').innerText();
  const after = await page.snapshot();
  await page.screenshot({ path: `${evidenceDir}/m1-r02-stagehand.png`, fullPage: true });

  const oracleResponse = await fetch(`${baseUrl}/api/oracle?run_id=${encodeURIComponent(runId)}`);
  assert.equal(oracleResponse.status, 200);
  const oracle = await oracleResponse.json();
  const authorizationResponse = await fetch(`${baseUrl}/api/authorization?run_id=${encodeURIComponent(runId)}&session_kind=old`);
  assert.equal(authorizationResponse.status, 200);
  const authorization = await authorizationResponse.json();
  assert.equal(oracle.membership_events.effective_tier, 'silver');
  assert.equal(oracle.membership_events.current_event_version, 6);
  assert.equal(oracle.membership_authorization.rule_id, 'M1-R02');
  assert.equal(oracle.membership_authorization.session_kind, 'old');
  assert.equal(oracle.membership_authorization.session_id, 'session_m1_old');
  assert.equal(oracle.membership_authorization.decision, 'denied');
  assert.equal(oracle.entitlement_ledger.historical_coupon.current_status, 'valid_at_seed');
  assert.equal(authorization.decision, 'denied');
  assert.equal(authorization.session_id, 'session_m1_old');
  assert.equal(seedTier, 'Gold');
  assert.equal(oldSessionBefore, '可用');
  assert.equal(oldSessionAfter, '可用');
  assert.match(authorizationText, /拒绝/);

  const result = {
    tool: '@browserbasehq/stagehand',
    version: '4.5.0',
    chrome: '158.0.8127.108',
    mode: 'local browser; deterministic Stagehand Page API; no model call',
    allowedDomains: ['127.0.0.1'],
    scenario: 'M1-R02 gold_to_silver fixture scenario',
    seed_run_id: seedRunId,
    run_id: runId,
    ui: { tier_before: seedTier, old_session_before: oldSessionBefore, tier_after: effectiveTier, old_session_after: oldSessionAfter, authorization: authorizationText },
    oracle: { membership_authorization: oracle.membership_authorization, membership_events: oracle.membership_events, entitlement_ledger: oracle.entitlement_ledger },
    independent_authorization: authorization,
    before_snapshot: before.formattedTree,
    after_snapshot: after.formattedTree,
  };
  await writeFile(`${evidenceDir}/m1-r02-stagehand.json`, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ result, screenshot: `${evidenceDir}/m1-r02-stagehand.png` }, null, 2));
} finally {
  if (stagehand) await stagehand.close();
  await browser.close();
}
