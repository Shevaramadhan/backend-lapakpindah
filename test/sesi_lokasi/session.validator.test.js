import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CLOCK_TOLERANCE_MS,
  checkSessionTimes,
  requireCoordinate,
  validateCloseSession,
  validateCorrectTimes,
  validateOpenSession,
} from '../../src/modules/sesi_lokasi/sessions/session.validator.js';

const now = new Date('2026-12-13T02:00:00.000Z');
const minutes = (n) => n * 60 * 1000;
const at = (offsetMs) => new Date(now.getTime() + offsetMs);

/** Memeriksa error 422 dengan pesan pada kolom tertentu. */
function rejects422(fn, field) {
  assert.throws(fn, (err) => {
    assert.equal(err.status, 422);
    if (field) assert.ok(err.errors?.[field], `errors.${field} harus ada`);
    return true;
  });
}

// ── Buka lapak (POST /sessions) ──

test('buka sesi valid: locationId & plannedCloseAt menjadi Date', () => {
  const result = validateOpenSession(
    { locationId: 1, plannedCloseAt: '2026-12-13T06:30:00.000Z' },
    now,
  );
  assert.equal(result.locationId, 1);
  assert.deepEqual(result.plannedCloseAt, new Date('2026-12-13T06:30:00.000Z'));
});

test('buka sesi tanpa isian ditolak untuk kedua kolom', () => {
  assert.throws(
    () => validateOpenSession({}, now),
    (err) => err.status === 422 && Boolean(err.errors.locationId && err.errors.plannedCloseAt),
  );
  rejects422(() => validateOpenSession(undefined, now), 'locationId');
});

test('rencana jam tutup harus setelah jam sekarang dan berformat ISO', () => {
  rejects422(
    () => validateOpenSession({ locationId: 1, plannedCloseAt: now.toISOString() }, now),
    'plannedCloseAt',
  );
  rejects422(
    () => validateOpenSession({ locationId: 1, plannedCloseAt: '13-12-2026 10:00' }, now),
    'plannedCloseAt',
  );
  rejects422(
    () => validateOpenSession({ locationId: '1', plannedCloseAt: at(minutes(60)).toISOString() }, now),
    'locationId',
  );
});

test('lokasi tanpa koordinat tidak bisa dibuka lapak', () => {
  assert.throws(
    () => requireCoordinate({ latitude: null, longitude: null }),
    (err) => err.status === 422 && /koordinat/.test(err.message),
  );
  assert.doesNotThrow(() => requireCoordinate({ latitude: -0.3051, longitude: 100.3692 }));
});

// ── Tutup lapak (POST /sessions/:id/close) ──

test('tutup tanpa isi: jam tutup = sekarang, jam buka tidak diubah', () => {
  assert.deepEqual(validateCloseSession(undefined, now), { openedAt: null, closedAt: now });
  assert.deepEqual(validateCloseSession({}, now), { openedAt: null, closedAt: now });
});

test('tutup dengan koreksi jam buka & jam tutup', () => {
  const result = validateCloseSession(
    { openedAt: '2026-12-12T23:10:00.000Z', closedAt: '2026-12-13T01:55:00.000Z' },
    now,
  );
  assert.deepEqual(result.openedAt, new Date('2026-12-12T23:10:00.000Z'));
  assert.deepEqual(result.closedAt, new Date('2026-12-13T01:55:00.000Z'));
  rejects422(() => validateCloseSession({ closedAt: 'kemarin' }, now), 'closedAt');
});

// ── Koreksi jam (PUT /sessions/:id) ──

test('koreksi jam: jam buka wajib, jam tutup opsional', () => {
  rejects422(() => validateCorrectTimes({}), 'openedAt');
  assert.deepEqual(validateCorrectTimes({ openedAt: '2026-12-13T01:00:00.000Z' }), {
    openedAt: new Date('2026-12-13T01:00:00.000Z'),
    closedAt: null,
  });
});

// ── Aturan urutan jam (dipakai tutup & koreksi) ──

test('jam tutup harus setelah jam buka', () => {
  rejects422(() => checkSessionTimes({ openedAt: at(-minutes(30)), closedAt: at(-minutes(30)) }, now), 'closedAt');
  rejects422(() => checkSessionTimes({ openedAt: at(-minutes(30)), closedAt: at(-minutes(60)) }, now), 'closedAt');
  assert.doesNotThrow(() => checkSessionTimes({ openedAt: at(-minutes(60)), closedAt: now }, now));
});

test('jam buka & jam tutup tidak boleh di masa depan (toleransi selisih jam HP)', () => {
  // Masih dalam toleransi → diterima
  assert.doesNotThrow(() =>
    checkSessionTimes({ openedAt: at(-minutes(60)), closedAt: at(CLOCK_TOLERANCE_MS) }, now),
  );
  // Lewat toleransi → ditolak
  rejects422(
    () => checkSessionTimes({ openedAt: at(-minutes(60)), closedAt: at(CLOCK_TOLERANCE_MS + 1000) }, now),
    'closedAt',
  );
  rejects422(() => checkSessionTimes({ openedAt: at(minutes(10)), closedAt: null }, now), 'openedAt');
  // Sesi aktif (tanpa jam tutup) cukup cek jam buka
  assert.doesNotThrow(() => checkSessionTimes({ openedAt: at(-minutes(5)), closedAt: null }, now));
});
