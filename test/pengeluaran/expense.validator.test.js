import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EXPENSE_CATEGORIES,
  validateExpense,
} from '../../src/modules/pengeluaran/expenses/expense.validator.js';

test('pengeluaran valid dirapikan: description di-trim dan kategori diterima', () => {
  for (const category of EXPENSE_CATEGORIES) {
    assert.deepEqual(
      validateExpense({
        description: '  Beli es batu  ',
        amount: 15000,
        category,
      }),
      {
        description: 'Beli es batu',
        amount: 15000,
        category,
      },
    );
  }
});

test('pengeluaran invalid ditolak 422 dengan errors per kolom', () => {
  assert.throws(
    () =>
      validateExpense({
        description: '   ',
        amount: 0,
        category: 'tidakAda',
      }),
    (err) => {
      assert.equal(err.status, 422);
      assert.ok(err.errors.description);
      assert.ok(err.errors.amount);
      assert.ok(err.errors.category);
      return true;
    },
  );
});

test('pengeluaran menolak nominal desimal atau negatif', () => {
  assert.throws(
    () =>
      validateExpense({
        description: 'Gas LPG',
        amount: 1500.5,
        category: 'operasional',
      }),
    (err) => {
      assert.equal(err.status, 422);
      assert.ok(err.errors.amount);
      return true;
    },
  );
});
