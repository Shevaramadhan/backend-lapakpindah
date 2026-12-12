import { Router } from 'express';
import * as locations from './locations/location.controller.js';
import * as sessions from './sessions/session.controller.js';

// Pemilik: Anggota 1 — Modul 1 Lokasi & Sesi Jualan (FR-01 s.d. FR-05).
// Kontrak lengkap: docs/api/kontrak-api.md bagian Modul 1.
// File ini hanya diubah oleh pemilik modul.
export const sesiLokasiRoutes = Router();

// FR-01 CRUD lokasi (SUDAH JADI — juga contoh pola untuk modul lain)
// FR-02 koordinat GPS ikut disimpan lewat body latitude/longitude.
sesiLokasiRoutes.get('/locations', locations.list);
sesiLokasiRoutes.get('/locations/:id', locations.show);
sesiLokasiRoutes.post('/locations', locations.create);
sesiLokasiRoutes.put('/locations/:id', locations.update);
sesiLokasiRoutes.delete('/locations/:id', locations.remove);

// FR-03 sesi jualan. /sessions/active dibuat Koordinator untuk Modul 2 dan 3.
// Daftarkan sebelum '/sessions/:id' agar "active" tidak dianggap ID.
sesiLokasiRoutes.get('/sessions/active', sessions.active);
sesiLokasiRoutes.get('/sessions', sessions.list); // riwayat (?locationId=)
sesiLokasiRoutes.post('/sessions', sessions.open); // buka lapak + biaya tetap (FR-08)
sesiLokasiRoutes.post('/sessions/:id/close', sessions.close); // tutup lapak
sesiLokasiRoutes.put('/sessions/:id', sessions.correct); // koreksi jam buka/tutup
