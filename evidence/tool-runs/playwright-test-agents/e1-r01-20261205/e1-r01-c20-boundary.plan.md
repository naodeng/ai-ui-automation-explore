# E1-R01 C20 boundary

## Application Overview

Project chromium with seed tests/seed.spec.ts; local synthetic E1 only at the approved run URL. Validate the C20 threshold UI against the read-only checkout Oracle for subtotal 99 and subtotal 100. No order actions.

## Test Scenarios

### 1. E1-R01 C20 threshold boundary

**Seed:** `tests/seed.spec.ts`

#### 1.1. C20 gives no discount at subtotal 99

**File:** `tests/e1-r01-c20-boundary.spec.ts`

**Steps:**
  1. Start from the seeded local E1 page and select the cart amount below the discount threshold (¥99.00).
    - expect: The page stays on the seeded local E1 checkout preview.
  2. Read the visible amount summary.
    - expect: 商品小计 is ¥99.00.
    - expect: 优惠券 C20 shows no discount (¥0.00 or no applied discount).
    - expect: 应付金额 is ¥99.00.
    - expect: No order action is taken.
  3. Compare the read-only Oracle checkout result for run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2, seed_id=e1-threshold, user_id=user_e1.
    - expect: Oracle subtotal is 99, discount is 0, and payable is 99; these values agree with the visible UI.

#### 1.2. C20 gives a 20 discount at subtotal 100

**File:** `tests/e1-r01-c20-boundary.spec.ts`

**Steps:**
  1. Select the cart amount at the discount threshold (¥100.00).
    - expect: The page stays on the seeded local E1 checkout preview.
  2. Read the visible amount summary.
    - expect: 商品小计 is ¥100.00.
    - expect: 优惠券 C20 shows − ¥20.00 and indicates that it is applied.
    - expect: 应付金额 is ¥80.00.
    - expect: No order action is taken.
  3. Compare the read-only Oracle checkout result for run_id=e1-manual-fcfcc3b9-e589-46a7-ac13-e2c0c2471fb2, seed_id=e1-threshold, user_id=user_e1.
    - expect: Oracle subtotal is 100, discount is 20, and payable is 80; these values agree with the visible UI.
