import { findActiveSession } from '../../../shared/active-session.js';
import { parseId } from '../../../shared/validate.js';
import * as repository from './session.repository.js';
import {
  validateCloseSession,
  validateCorrectTimes,
  validateOpenSession,
} from './session.validator.js';

// Express 5 meneruskan error dari fungsi async ke errorHandler secara otomatis,
// jadi controller tidak perlu try-catch.

// GET /sessions/active → sesi aktif, atau null jika belum ada.
// (Dibuat Koordinator lebih dulu karena Modul 2 dan 3 membutuhkannya.)
export async function active(req, res) {
  res.json(await findActiveSession(req.userId));
}

// GET /sessions?locationId= → riwayat sesi, terbaru dulu.
export async function list(req, res) {
  const locationId = req.query.locationId === undefined ? null : parseId(req.query.locationId);
  res.json(await repository.findAll(req.userId, { locationId }));
}

// POST /sessions → buka lapak (201).
export async function open(req, res) {
  const session = await repository.open(req.userId, validateOpenSession(req.body));
  res.status(201).json(session);
}

// POST /sessions/:id/close → tutup lapak.
export async function close(req, res) {
  const id = parseId(req.params.id);
  res.json(await repository.close(req.userId, id, validateCloseSession(req.body)));
}

// PUT /sessions/:id → koreksi jam buka/tutup.
export async function correct(req, res) {
  const id = parseId(req.params.id);
  res.json(await repository.correctTimes(req.userId, id, validateCorrectTimes(req.body)));
}
