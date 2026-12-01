import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../../../config/env.js';
import { requireActiveSession } from '../../../shared/active-session.js';
import { HttpError } from '../../../shared/http-error.js';
import { parseId } from '../../../shared/validate.js';
import * as repository from './expense.repository.js';
import { validateExpense } from './expense.validator.js';

async function deleteUploadFile(receiptPhotoUrl) {
  if (!receiptPhotoUrl) return;
  const filename = path.basename(receiptPhotoUrl);
  const fullPath = path.join(config.uploadDir, filename);
  await unlink(fullPath).catch(() => {});
}

export async function list(req, res) {
  const rawSessionId = req.query.sessionId;
  let sessionId;

  if (rawSessionId !== undefined && rawSessionId !== '') {
    sessionId = parseId(rawSessionId);
    const exists = await repository.sessionBelongsToUser(req.userId, sessionId);
    if (!exists) throw new HttpError(404, 'Sesi jualan tidak ditemukan');
  } else {
    const active = await requireActiveSession(req.userId);
    sessionId = active.id;
  }

  res.json(await repository.findBySession(req.userId, sessionId));
}

export async function history(req, res) {
  res.json(await repository.findHistoryGrouped(req.userId));
}

export async function create(req, res) {
  const session = await requireActiveSession(req.userId);
  const data = validateExpense(req.body);
  const expense = await repository.create(req.userId, session.id, data);
  res.status(201).json(expense);
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const data = validateExpense(req.body);
  const expense = await repository.update(req.userId, id, data);
  if (!expense) throw new HttpError(404, 'Pengeluaran tidak ditemukan');
  res.json(expense);
}

export async function remove(req, res) {
  const id = parseId(req.params.id);
  const existing = await repository.findById(req.userId, id);
  if (!existing) throw new HttpError(404, 'Pengeluaran tidak ditemukan');

  if (existing.isFixedCost) {
    throw new HttpError(409, 'Biaya tetap tidak dapat dihapus. Ubah di pengaturan lokasi.');
  }

  await repository.remove(req.userId, id);
  await deleteUploadFile(existing.receiptPhotoUrl);
  res.status(204).end();
}

export async function uploadReceipt(req, res) {
  const id = parseId(req.params.id);
  const existing = await repository.findById(req.userId, id);
  if (!existing) {
    if (req.file) await deleteUploadFile(req.file.filename);
    throw new HttpError(404, 'Pengeluaran tidak ditemukan');
  }

  if (!req.file) {
    throw new HttpError(422, 'Foto nota wajib dipilih', {
      photo: 'Foto nota wajib dipilih',
    });
  }

  const nextUrl = `/uploads/${req.file.filename}`;
  const updated = await repository.updateReceiptUrl(req.userId, id, nextUrl);
  if (existing.receiptPhotoUrl && existing.receiptPhotoUrl !== nextUrl) {
    await deleteUploadFile(existing.receiptPhotoUrl);
  }
  res.json(updated);
}

export async function removeReceipt(req, res) {
  const id = parseId(req.params.id);
  const existing = await repository.findById(req.userId, id);
  if (!existing) throw new HttpError(404, 'Pengeluaran tidak ditemukan');

  const updated = await repository.updateReceiptUrl(req.userId, id, null);
  await deleteUploadFile(existing.receiptPhotoUrl);
  res.json(updated);
}
