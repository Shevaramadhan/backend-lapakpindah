import { db } from '../../../config/db.js';
import { HttpError } from '../../../shared/http-error.js';
import { applyFixedCosts } from '../../pengeluaran/fixed_costs/apply-fixed-costs.js';
import { checkSessionTimes, requireCoordinate } from './session.validator.js';

const columns = `s.id, s.location_id AS locationId, l.name AS locationName,
  s.opened_at AS openedAt, s.planned_close_at AS plannedCloseAt,
  s.closed_at AS closedAt, s.status`;
const fromSessions = 'FROM sales_sessions s JOIN locations l ON l.id = s.location_id';

export async function findAll(userId, { locationId = null } = {}) {
  const filter = locationId === null ? '' : 'AND s.location_id = ?';
  const params = locationId === null ? [userId] : [userId, locationId];
  const [rows] = await db.query(
    `SELECT ${columns} ${fromSessions}
      WHERE s.user_id = ? ${filter}
      ORDER BY s.opened_at DESC, s.id DESC`,
    params,
  );
  return rows;
}

export async function findById(userId, id, connection = db) {
  const [rows] = await connection.query(
    `SELECT ${columns} ${fromSessions} WHERE s.user_id = ? AND s.id = ?`,
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function open(userId, { locationId, plannedCloseAt }, now = new Date()) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [active] = await connection.query(
      "SELECT id FROM sales_sessions WHERE user_id = ? AND status = 'aktif' FOR UPDATE",
      [userId],
    );
    if (active.length > 0) {
      throw new HttpError(409, 'Masih ada lapak yang buka. Tutup sesi itu dulu.');
    }

    const [locations] = await connection.query(
      'SELECT id, latitude, longitude FROM locations WHERE user_id = ? AND id = ?',
      [userId, locationId],
    );
    if (!locations[0]) throw new HttpError(404, 'Lokasi tidak ditemukan');
    requireCoordinate(locations[0]);

    const [result] = await connection.query(
      'INSERT INTO sales_sessions (user_id, location_id, opened_at, planned_close_at) VALUES (?, ?, ?, ?)',
      [userId, locationId, now, plannedCloseAt],
    );
    const sessionId = result.insertId;

    await applyFixedCosts(connection, { sessionId, locationId, recordedAt: now });

    await connection.commit();
    return findById(userId, sessionId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

export async function close(userId, id, { openedAt, closedAt }, now = new Date()) {
  const session = await findById(userId, id);
  if (!session) throw new HttpError(404, 'Sesi tidak ditemukan');
  if (session.status !== 'aktif') throw new HttpError(409, 'Sesi ini sudah ditutup');

  const times = { openedAt: openedAt ?? session.openedAt, closedAt };
  checkSessionTimes(times, now);

  const [result] = await db.query(
    `UPDATE sales_sessions SET opened_at = ?, closed_at = ?, status = 'selesai'
      WHERE user_id = ? AND id = ? AND status = 'aktif'`,
    [times.openedAt, times.closedAt, userId, id],
  );
  if (result.affectedRows === 0) throw new HttpError(409, 'Sesi ini sudah ditutup');
  return findById(userId, id);
}

export async function correctTimes(userId, id, { openedAt, closedAt }, now = new Date()) {
  const session = await findById(userId, id);
  if (!session) throw new HttpError(404, 'Sesi tidak ditemukan');

  const isActive = session.status === 'aktif';
  if (isActive && closedAt) {
    throw new HttpError(422, 'Sesi yang masih buka ditutup lewat tombol Tutup lapak', {
      closedAt: 'Sesi masih buka; jam tutup belum bisa diisi',
    });
  }
  if (!isActive && !closedAt) {
    throw new HttpError(422, 'Data sesi tidak valid', { closedAt: 'Jam tutup wajib diisi' });
  }
  checkSessionTimes({ openedAt, closedAt }, now);

  await db.query(
    'UPDATE sales_sessions SET opened_at = ?, closed_at = ? WHERE user_id = ? AND id = ?',
    [openedAt, isActive ? null : closedAt, userId, id],
  );
  return findById(userId, id);
}
