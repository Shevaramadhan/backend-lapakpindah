import { db } from '../../../config/db.js';

const columns = 'id, name, note, latitude, longitude, created_at AS createdAt, updated_at AS updatedAt';

export async function findAll(userId) {
  const [rows] = await db.query(
    `SELECT ${columns} FROM locations WHERE user_id = ? ORDER BY name`,
    [userId],
  );
  return rows;
}

export async function findById(userId, id) {
  const [rows] = await db.query(
    `SELECT ${columns} FROM locations WHERE user_id = ? AND id = ?`,
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function create(userId, { name, note, latitude, longitude }) {
  const [result] = await db.query(
    'INSERT INTO locations (user_id, name, note, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
    [userId, name, note, latitude, longitude],
  );
  return findById(userId, result.insertId);
}

export async function update(userId, id, { name, note, latitude, longitude }) {
  const [result] = await db.query(
    'UPDATE locations SET name = ?, note = ?, latitude = ?, longitude = ? WHERE user_id = ? AND id = ?',
    [name, note, latitude, longitude, userId, id],
  );
  return result.affectedRows === 0 ? null : findById(userId, id);
}

export async function remove(userId, id) {
  const [result] = await db.query('DELETE FROM locations WHERE user_id = ? AND id = ?', [userId, id]);
  return result.affectedRows > 0;
}
