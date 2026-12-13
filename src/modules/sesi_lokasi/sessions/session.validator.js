import { HttpError } from '../../../shared/http-error.js';
import { readDateTime, readPositiveInt, throwIfInvalid } from '../../../shared/validate.js';

// Validasi isian sesi jualan (FR-03). Fungsi di sini tidak menyentuh database,
// jadi bisa diuji langsung dengan `npm test`. Parameter `now` bisa diisi saat test.

// Jam HP dan jam server bisa selisih sedikit. Jam yang dikirim aplikasi boleh
// lewat dari jam server paling lama 2 menit sebelum dianggap "masa depan".
export const CLOCK_TOLERANCE_MS = 2 * 60 * 1000;

// POST /sessions → { locationId, plannedCloseAt }. Jam buka diisi server (jam sekarang).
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

// POST /sessions/:id/close → isi opsional { openedAt?, closedAt? }.
// Tanpa isi: jam tutup = jam sekarang dan jam buka tidak berubah (sesuai kontrak awal).
// openedAt dikirim jika jam buka dikoreksi di lembar Tutup Lapak.
export function validateCloseSession(body, now = new Date()) {
  const errors = {};
  const openedAt = readDateTime(body, 'openedAt', errors, { label: 'Jam buka', required: false });
  const closedAt = readDateTime(body, 'closedAt', errors, { label: 'Jam tutup', required: false });
  throwIfInvalid(errors, 'Data sesi tidak valid');
  return { openedAt, closedAt: closedAt ?? now };
}

// PUT /sessions/:id → { openedAt, closedAt? }: koreksi jam dari Riwayat Sesi.
// closedAt dikirim untuk sesi yang sudah selesai; kosong untuk sesi aktif.
export function validateCorrectTimes(body) {
  const errors = {};
  const openedAt = readDateTime(body, 'openedAt', errors, { label: 'Jam buka' });
  const closedAt = readDateTime(body, 'closedAt', errors, { label: 'Jam tutup', required: false });
  throwIfInvalid(errors, 'Data sesi tidak valid');
  return { openedAt, closedAt };
}

// Aturan urutan jam yang sama untuk tutup sesi dan koreksi jam:
// jam buka tidak di masa depan, jam tutup setelah jam buka dan tidak di masa depan.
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

// Aturan kelompok: lapak hanya bisa dibuka di lokasi yang sudah punya
// koordinat (FR-02), agar Rute ke lokasi (FR-04) selalu bisa dipakai.
export function requireCoordinate(location) {
  if (location.latitude === null || location.longitude === null) {
    throw new HttpError(422, 'Tandai koordinat lokasi dulu sebelum membuka lapak');
  }
}
