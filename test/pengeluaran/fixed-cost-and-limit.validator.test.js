import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  validateCreateFixedCost,
  validateUpdateFixedCost,
} from '../../src/modules/pengeluaran/fixed_costs/fixed-cost.validator.js';
import { validateExpenseLimit } from '../../src/modules/pengeluaran/limits/limit.validator.js';

test('biaya tetap valid dirapikan untuk create dan update', () => {
  assert.deepEqual(
    validateCreateFixedCost({
      locationId: 1,
      description: '  Retribusi CFD  ',
      amount: 10000,
    }),
    {
      locationId: 1,
      description: 'Retribusi CFD',
      amount: 10000,
    },
  );

  assert.deepEqual(
    validateUpdateFixedCost({
      description: '  Sewa tempat  ',
      amount: 50000,
    }),
    {
      description: 'Sewa tempat',
      amount: 50000,
    },
  );
});

test('biaya tetap invalid ditolak 422 dengan errors per kolom', () => {
  assert.throws(
    () =>
      validateCreateFixedCost({
        locationId: 0,
        description: '',
        amount: -100,
      }),
    (err) => {
      assert.equal(err.status, 422);
      assert.ok(err.errors.locationId);
      assert.ok(err.errors.description);
      assert.ok(err.errors.amount);
      return true;
    },
  );
});

test('batas pengeluaran harus bilangan bulat minimal 1', () => {
  assert.deepEqual(validateExpenseLimit({ limitAmount: 200000 }), {
    limitAmount: 200000,
  });

  for (const invalid of [0, -5000, 1000.5, null]) {
    assert.throws(
      () => validateExpenseLimit({ limitAmount: invalid }),
      (err) => {
        assert.equal(err.status, 422);
        assert.ok(err.errors.limitAmount);
        return true;
      },
    );
  }
});
