---
name: test-case-generator
description: |
  Automated scaffolding of unit and integration tests (Vitest/Jest/PHPUnit/pytest/Go testing). Trigger with "write tests", "test this module", "improve test coverage", "add unit tests", "scaffold tests for this function", or whenever you complete complex business logic and want to verify it. Also triggers on: "mock this dependency", "test this API endpoint", "write integration tests".
---

> Load `templates/vitest.stubs.js` before proceeding with JavaScript/TypeScript tests.

# Test Case Generator

## Step 1 — Framework Auto-Discovery

```bash
# JavaScript / Node
cat package.json | python -c "import json,sys; d=json.load(sys.stdin); print([k for k in d.get('devDependencies',{}) if k in ['vitest','jest','@testing-library/react','mocha']])"

# Python
ls pyproject.toml setup.cfg pytest.ini 2>/dev/null && echo "pytest"
# or: grep -r "import unittest" src/

# PHP
cat composer.json | python -c "import json,sys; d=json.load(sys.stdin); print([k for k in d.get('require-dev',{}) if 'phpunit' in k])"

# Go
grep -r "testing" --include="*.go" -l .
```

| Framework Detected | Test Runner Command |
|---|---|
| `vitest` | `npx vitest run path/to/file.test.ts` |
| `jest` | `npx jest path/to/file.test.js` |
| `pytest` | `python -m pytest path/to/test_file.py -v` |
| `phpunit` | `./vendor/bin/phpunit tests/` |
| Go `testing` | `go test ./... -v -run TestFunctionName` |

---

## Step 2 — Coverage Matrix (Minimum Required)

For every function/module tested, generate **at minimum**:

1. ✅ **Happy Path** — Normal input, expected output
2. ❌ **Edge Case: Empty / Zero / Null** — What happens at the boundary?
3. ❌ **Edge Case: Invalid Input** — What should it reject or throw?
4. 💥 **Error / Exception** — What error does it raise, and is it the right one?

> For complex business logic: add a **5th Property Test** — randomly generated inputs that must satisfy an invariant (e.g., `output.length >= input.length`).

---

## Vitest / Jest (TypeScript)

```typescript
// Example: testing a utility function `calculateDiscount`
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculateDiscount } from '../src/pricing/discount';

describe('calculateDiscount', () => {
  // 1. Happy path
  it('applies 10% discount to a standard order', () => {
    const result = calculateDiscount({ total: 100, couponCode: 'SAVE10' });
    expect(result.discountedTotal).toBe(90);
    expect(result.savings).toBe(10);
  });

  // 2. Edge case: zero total
  it('returns 0 discount on a zero-value order', () => {
    const result = calculateDiscount({ total: 0, couponCode: 'SAVE10' });
    expect(result.discountedTotal).toBe(0);
    expect(result.savings).toBe(0);
  });

  // 3. Edge case: invalid coupon
  it('returns original total when coupon is invalid', () => {
    const result = calculateDiscount({ total: 100, couponCode: 'INVALID' });
    expect(result.discountedTotal).toBe(100);
    expect(result.savings).toBe(0);
  });

  // 4. Error case: negative total
  it('throws RangeError for negative order total', () => {
    expect(() => calculateDiscount({ total: -50, couponCode: 'SAVE10' }))
      .toThrow(RangeError);
    expect(() => calculateDiscount({ total: -50, couponCode: 'SAVE10' }))
      .toThrow('Order total cannot be negative');
  });
});
```

### Mocking External Dependencies

```typescript
// Mock an external module (e.g., database call, API request)
import { getUserById } from '../src/services/userService';
vi.mock('../src/services/userService');

describe('OrderController.placeOrder', () => {
  beforeEach(() => {
    // Reset mocks between tests — critical to prevent state leakage
    vi.resetAllMocks();
  });

  it('places order for a valid, active user', async () => {
    // Arrange: mock returns a specific value for this test only
    vi.mocked(getUserById).mockResolvedValue({
      id: 1,
      status: 'active',
      email: 'test@example.com',
    });

    // Act
    const result = await placeOrder({ userId: 1, items: [{ sku: 'A1', qty: 2 }] });

    // Assert
    expect(result.status).toBe('confirmed');
    expect(getUserById).toHaveBeenCalledOnce();
    expect(getUserById).toHaveBeenCalledWith(1);
  });

  it('rejects order for a suspended user', async () => {
    vi.mocked(getUserById).mockResolvedValue({ id: 2, status: 'suspended' });

    await expect(placeOrder({ userId: 2, items: [] }))
      .rejects.toThrow('User account is suspended');
  });
});
```

---

## pytest (Python)

```python
# tests/test_discount.py
import pytest
from src.pricing.discount import calculate_discount, InvalidCouponError

class TestCalculateDiscount:
    def test_happy_path_valid_coupon(self):
        """Standard 10% discount applied correctly."""
        result = calculate_discount(total=100.0, coupon_code='SAVE10')
        assert result.discounted_total == 90.0
        assert result.savings == 10.0

    def test_zero_total_returns_zero_discount(self):
        result = calculate_discount(total=0.0, coupon_code='SAVE10')
        assert result.discounted_total == 0.0

    def test_invalid_coupon_raises_error(self):
        with pytest.raises(InvalidCouponError, match="Coupon 'INVALID' not found"):
            calculate_discount(total=100.0, coupon_code='INVALID')

    def test_negative_total_raises_range_error(self):
        with pytest.raises(ValueError, match="total cannot be negative"):
            calculate_discount(total=-50.0, coupon_code='SAVE10')

    @pytest.mark.parametrize("total,coupon,expected", [
        (200.0, 'SAVE10', 180.0),
        (50.0, 'SAVE10', 45.0),
        (1000.0, 'SAVE20', 800.0),
    ])
    def test_discount_amounts_parametrized(self, total, coupon, expected):
        result = calculate_discount(total=total, coupon_code=coupon)
        assert result.discounted_total == pytest.approx(expected, rel=1e-3)


# Mocking external calls with pytest-mock (pip install pytest-mock)
def test_order_placed_for_active_user(mocker):
    mock_get_user = mocker.patch('src.orders.get_user_by_id')
    mock_get_user.return_value = {'id': 1, 'status': 'active'}

    result = place_order(user_id=1, items=[{'sku': 'A1', 'qty': 2}])

    assert result['status'] == 'confirmed'
    mock_get_user.assert_called_once_with(1)
```

---

## Integration Test Pattern

```typescript
// Integration test — uses real DB (test database), no mocks
describe('UserRepository (integration)', () => {
  let db: Database;

  beforeAll(async () => {
    db = await Database.connect(process.env.TEST_DATABASE_URL!);
    await db.migrate();
  });

  afterAll(async () => {
    await db.truncate(['users']);
    await db.close();
  });

  it('creates and retrieves a user round-trip', async () => {
    const repo = new UserRepository(db);
    const created = await repo.create({ email: 'test@example.com', name: 'Test User' });

    expect(created.id).toBeTypeOf('number');

    const fetched = await repo.findById(created.id);
    expect(fetched?.email).toBe('test@example.com');
  });
});
```

---

## Output Format

After generating tests:
1. Show the complete test file
2. **Run the tests immediately**: `npm run test -- path/to/file.test.ts`
3. Report results:

```
## Tests Generated — <module name>

| Test | Type | Status |
|---|---|---|
| Happy path: valid coupon | Unit | ✅ Pass |
| Edge: zero total | Unit | ✅ Pass |
| Error: invalid coupon | Unit | ✅ Pass |
| Error: negative total | Unit | ✅ Pass |

**Coverage:** 4 test cases | Run: `npx vitest run src/pricing/discount.test.ts`
**Next:** Consider adding integration tests for the full order flow.
```