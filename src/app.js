import cors from 'cors';
import express from 'express';
import { config } from './config/env.js';
import { db } from './config/db.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { authRoutes } from './modules/auth/index.js';
import { evaluasiLokasiRoutes } from './modules/evaluasi_lokasi/index.js';
import { pengeluaranRoutes } from './modules/pengeluaran/index.js';
import { penjualanRoutes } from './modules/penjualan/index.js';
import { sesiLokasiRoutes } from './modules/sesi_lokasi/index.js';

export const app = express();

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(config.uploadDir));

app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'ok', database: 'disconnected' });
  }
});

const api = express.Router();
api.use(authRoutes);

api.use(requireAuth);
api.use(sesiLokasiRoutes);
api.use(pengeluaranRoutes);
api.use(penjualanRoutes);
api.use(evaluasiLokasiRoutes);

app.use('/api/v1', api);

app.use(notFound);
app.use(errorHandler);
