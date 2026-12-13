import { HttpError } from '../../../shared/http-error.js';
import { readDateTime, readPositiveInt, throwIfInvalid } from '../../../shared/validate.js';

export const CLOCK_TOLERANCE_MS = 2 * 60 * 1000;

export function validateOpenSession(body, now = new Date()) {
  const errors = {};
  const locationId = readPositiveInt(body, 'locationId', errors, { label: 'Lokasi' });
  const plannedCloseAt = readDateTime(body, 'plannedCloseAt', errors, {
    label: 'Rencana jam tutup',
  });
  if (plannedCloseAt && plannedCloseAt <= now) {
    errors.plannedCloseAt = 'Rencana jam tutup harus setelah jam buka';
  }
  throwIfInvalid(errors, 'Data sesi tidak valid');
  return { locationId, plannedCloseAt };
}

export function validateCloseSession(body, now = new Date()) {
  const errors = {};
  const openedAt = readDateTime(body, 'openedAt', errors, { label: 'Jam buka', required: false });
  const closedAt = readDateTime(body, 'closedAt', errors, { label: 'Jam tutup', required: false });
  throwIfInvalid(errors, 'Data sesi tidak valid');
  return { openedAt, closedAt: closedAt ?? now };
}

export function validateCorrectTimes(body) {
  const errors = {};
  const openedAt = readDateTime(body, 'openedAt', errors, { label: 'Jam buka' });
  const closedAt = readDateTime(body, 'closedAt', errors, { label: 'Jam tutup', required: false });
  throwIfInvalid(errors, 'Data sesi tidak valid');
  return { openedAt, closedAt };
}

export function checkSessionTimes({ openedAt, closedAt }, now = new Date()) {
  const latest = now.getTime() + CLOCK_TOLERANCE_MS;
  const errors = {};
  if (openedAt.getTime() > latest) {
    errors.openedAt = 'Jam buka tidak boleh melewati jam sekarang';
  }
  if (closedAt) {
    if (closedAt <= openedAt) {
      errors.closedAt = 'Jam tutup harus setelah jam buka';
    } else if (closedAt.getTime() > latest) {
      errors.closedAt = 'Jam tutup tidak boleh melewati jam sekarang';
    }
  }
  throwIfInvalid(errors, 'Jam sesi tidak valid');
}

export function requireCoordinate(location) {
  if (location.latitude === null || location.longitude === null) {
    throw new HttpError(422, 'Tandai koordinat lokasi dulu sebelum membuka lapak');
  }
}
