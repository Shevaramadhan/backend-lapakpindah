import { readRupiah, throwIfInvalid } from '../../../shared/validate.js';

export function validateExpenseLimit(body) {
  const errors = {};
  const limitAmount = readRupiah(body, 'limitAmount', errors, {
    label: 'Batas pengeluaran',
    min: 1,
  });

  throwIfInvalid(errors, 'Data batas pengeluaran tidak valid');
  return { limitAmount };
}
