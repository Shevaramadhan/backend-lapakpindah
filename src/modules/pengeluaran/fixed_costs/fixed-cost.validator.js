import { readPositiveInt, readRupiah, readText, throwIfInvalid } from '../../../shared/validate.js';

const MAX_DESCRIPTION_LENGTH = 150;

export function validateCreateFixedCost(body) {
  const errors = {};
  const locationId = readPositiveInt(body, 'locationId', errors, { label: 'Lokasi' });
  const description = readText(body, 'description', errors, {
    label: 'Keterangan biaya tetap',
    max: MAX_DESCRIPTION_LENGTH,
  });
  const amount = readRupiah(body, 'amount', errors, { label: 'Jumlah biaya', min: 1 });

  throwIfInvalid(errors, 'Data biaya tetap tidak valid');
  return { locationId, description, amount };
}

export function validateUpdateFixedCost(body) {
  const errors = {};
  const description = readText(body, 'description', errors, {
    label: 'Keterangan biaya tetap',
    max: MAX_DESCRIPTION_LENGTH,
  });
  const amount = readRupiah(body, 'amount', errors, { label: 'Jumlah biaya', min: 1 });

  throwIfInvalid(errors, 'Data biaya tetap tidak valid');
  return { description, amount };
}
