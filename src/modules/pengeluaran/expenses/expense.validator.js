import { readRupiah, readText, throwIfInvalid } from '../../../shared/validate.js';

export const EXPENSE_CATEGORIES = [
  'bahanBaku',
  'operasional',
  'sewaRetribusi',
  'kemasan',
  'lainnya',
];

const CATEGORY_SET = new Set(EXPENSE_CATEGORIES);

export function validateExpense(body) {
  const errors = {};
  const description = readText(body, 'description', errors, {
    label: 'Keterangan pengeluaran',
    max: 150,
  });
  const amount = readRupiah(body, 'amount', errors, {
    label: 'Jumlah biaya',
    min: 1,
  });

  const rawCategory = typeof body?.category === 'string' ? body.category.trim() : '';
  if (rawCategory === '') {
    errors.category = 'Kategori pengeluaran wajib dipilih';
  } else if (!CATEGORY_SET.has(rawCategory)) {
    errors.category = 'Kategori pengeluaran tidak valid';
  }

  throwIfInvalid(errors, 'Data pengeluaran tidak valid');
  return { description, amount, category: rawCategory };
}
