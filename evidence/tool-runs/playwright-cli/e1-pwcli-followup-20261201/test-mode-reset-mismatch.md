# Test-mode reset helper mismatch and fix

## Finding before the fix

The first two `npm run demo:reset` attempts were made while the E1 server was started with `node scripts/start-e1-demo.mjs --test-mode`. Both exited 1 with `ENOENT` for `.local/e1-control-token`: test mode writes `.local/e1-test-control-token`, while `scripts/reset-e1-run.mjs` only read the standard token. The reset did not run and no Run state changed. The captured outputs remain in `reset-test-mode-attempt-1.stdout.txt` and `reset-test-mode-attempt-2.stdout.txt`.

## Fix and verification

The Reset CLI now accepts an explicit `--test-mode` flag and reads `.local/e1-test-control-token`; without that flag it continues to read `.local/e1-control-token`. It does not silently fall back between tokens. The new `tests/unit/e1-reset-cli.test.ts` integration test failed before the fix with the missing standard token, then passed by asserting the test token and reset request received by a temporary localhost server.

The real synthetic E1 Demo was then started with `PORT=4189 node scripts/start-e1-demo.mjs --test-mode`. Two calls to `PORT=4189 npm run demo:reset -- --test-mode --case E1 --seed e1-threshold --run-id e1-pwcli-testmode-reset-20261201` exited 0 and returned the same `state_sha256`: `3500da0d10c05f9c60fa974774e1cfed0e58d121dcf85f52f315a168043a7a94`. The read-only Oracle showed no quotes, orders, or ledger events and C20 available. Outputs are in `reset-test-mode-1.txt`, `reset-test-mode-2.txt`, and `oracle-after-test-mode-reset.json`.

The standard workflow remains valid: start with `npm run dev` and omit `--test-mode` from Reset. Its repeated checksum and Oracle are in `reset-default-1.txt`, `reset-default-2.txt`, and `oracle-after-reset.json`.
