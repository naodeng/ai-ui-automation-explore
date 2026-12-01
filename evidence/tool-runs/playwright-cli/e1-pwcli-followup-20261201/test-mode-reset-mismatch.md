# Reset helper mismatch observed in test mode

The first two `npm run demo:reset` attempts were made while the E1 server was started with `node scripts/start-e1-demo.mjs --test-mode`. Both exited 1 with `ENOENT` for `.local/e1-control-token`: test mode writes `.local/e1-test-control-token`, while `scripts/reset-e1-run.mjs` reads the standard token. The reset did not run and no Run state was changed. The captured npm stdout is retained in `reset-test-mode-attempt-1.stdout.txt` and `reset-test-mode-attempt-2.stdout.txt`.

The supported standard workflow was then exercised: start with `npm run dev`, call `npm run demo:reset -- --case E1 --seed e1-threshold --run-id e1-pwcli-reset-20261201` twice, and compare the `state_sha256`. Both calls exited 0 with the same checksum, and the read-only Oracle returned zero quotes, orders, or ledger events with C20 available. See `reset-default-1.txt`, `reset-default-2.txt`, and `oracle-after-reset.json`.
