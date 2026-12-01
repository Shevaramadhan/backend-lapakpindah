import { Router } from 'express';
import { uploadImage } from '../../shared/upload.js';
import { parseId } from '../../shared/validate.js';
import * as expenses from './expenses/expense.controller.js';
import * as fixedCosts from './fixed_costs/fixed-cost.controller.js';
import * as limits from './limits/limit.controller.js';

// Pemilik: Anggota 2 — Modul 2 Pengeluaran & Bukti Nota (FR-06 s.d. FR-10).
// Kontrak lengkap: docs/api/kontrak-api.md bagian Modul 2.
// File ini hanya diubah oleh pemilik modul.
export const pengeluaranRoutes = Router();

function requireValidIdParam(req, _res, next) {
  parseId(req.params.id);
  next();
}

// FR-06 & FR-07: Pengeluaran sesi aktif + riwayat + upload bukti nota
pengeluaranRoutes.get('/expenses', expenses.list);
pengeluaranRoutes.get('/expenses/history', expenses.history);
pengeluaranRoutes.post('/expenses', expenses.create);
pengeluaranRoutes.put('/expenses/:id', expenses.update);
pengeluaranRoutes.delete('/expenses/:id', expenses.remove);
pengeluaranRoutes.post(
  '/expenses/:id/receipt',
  requireValidIdParam,
  uploadImage.single('photo'),
  expenses.uploadReceipt,
);
pengeluaranRoutes.delete('/expenses/:id/receipt', expenses.removeReceipt);

// FR-08: Biaya tetap per lokasi
pengeluaranRoutes.get('/fixed-costs', fixedCosts.list);
pengeluaranRoutes.post('/fixed-costs', fixedCosts.create);
pengeluaranRoutes.put('/fixed-costs/:id', fixedCosts.update);
pengeluaranRoutes.delete('/fixed-costs/:id', fixedCosts.remove);

// FR-09 & FR-10: Batas pengeluaran sesi aktif & penanda notifikasi
pengeluaranRoutes.get('/expense-limit', limits.show);
pengeluaranRoutes.put('/expense-limit', limits.upsert);
pengeluaranRoutes.post('/expense-limit/notified', limits.markNotified);
