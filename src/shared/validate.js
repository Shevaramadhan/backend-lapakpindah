import { HttpError } from './http-error.js';

export function readText(body, field, errors, { label, max = 255, required = true }) {
  const value = typeof body?.[field] === 'string' ? body[field].trim() : '';
  if (value === '') {
    if (required) errors[field] = `${label} wajib diisi`;
    return null;
  }
  if (value.length > max) errors[field] = `${label} maksimal ${max} karakter`;
  return value;
}

export function readRupiah(body, field, errors, { label, required = true, min = 0 }) {
  const value = body?.[field];
  if (value === undefined || value === null) {
    if (required) errors[field] = `${label} wajib diisi`;
    return null;
  }
  if (!Number.isInteger(value) || value < min) {
    errors[field] = `${label} harus bilangan bulat minimal ${min}`;
  }
  return value;
}

export function readPositiveInt(body, field, errors, { label, required = true }) {
  const value = body?.[field];
  if (value === undefined || value === null) {
    if (required) errors[field] = `${label} wajib diisi`;
    return null;
  }
  if (!Number.isInteger(value) || value <= 0) {
    errors[field] = `${label} harus bilangan bulat lebih dari 0`;
  }
  return value;
}

export function readDateTime(body, field, errors, { label, required = true }) {
  const value = body?.[field];
  if (value === undefined || value === null || value === '') {
    if (required) errors[field] = `${label} wajib diisi`;
    return null;
  }
  const date = typeof value === 'string' ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    errors[field] = `${label} harus berformat waktu ISO 8601`;
    return null;
  }
  return date;
}

export function throwIfInvalid(errors, message) {
  if (Object.keys(errors).length > 0) throw new HttpError(422, message, errors);
}

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'ID harus bilangan bulat positif');
  }
  return id;
}
