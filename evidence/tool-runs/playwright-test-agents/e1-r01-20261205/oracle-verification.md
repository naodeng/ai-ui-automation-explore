# Independent E1 Oracle verification

Date: 2026-12-05 (Asia/Shanghai)  
Run: `e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2`  
Seed: `e1-threshold`; user: `user_e1`

After the Playwright boundary run, the local read-only endpoint was queried independently of the browser/Agent result:

```sh
curl -fsS 'http://127.0.0.1:4179/__test/oracle/checkout?run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2&seed_id=e1-threshold&user_id=user_e1' | jq '{run_id, seed_id, quote_99: ([.quotes[] | select(.subtotal_cents == 9900) | {subtotal_cents, discount_cents, payable_cents}] | first), quote_100: ([.quotes[] | select(.subtotal_cents == 10000) | {subtotal_cents, discount_cents, payable_cents}] | first), orders_count: (.orders | length), coupon_status: .coupon.status, coupon_ledger_count: (.coupon_ledger | length)}'
```

Exit code: `0`.

```json
{
  "run_id": "e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2",
  "seed_id": "e1-threshold",
  "quote_99": { "subtotal_cents": 9900, "discount_cents": 0, "payable_cents": 9900 },
  "quote_100": { "subtotal_cents": 10000, "discount_cents": 2000, "payable_cents": 8000 },
  "orders_count": 0,
  "coupon_status": "available",
  "coupon_ledger_count": 11
}
```

This confirms the E1-R01 threshold values and no order creation for this run. The 11 ledger entries are quote-discount events from repeated boundary checks; they are not orders or coupon reservations.
