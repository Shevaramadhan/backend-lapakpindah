import { db } from '../../../config/db.js';

const SELECT_COLUMNS = `
  fc.id,
  fc.location_id AS locationId,
  l.name AS locationName,
  fc.description,
  fc.amount
`;

export async function findAll(userId, locationId = null) {
  const params = [userId];
  let locationClause = '';
  if (locationId !== null) {
    locationClause = 'AND fc.location_id = ?';
    params.push(locationId);
  }

  const [rows] = await db.query(
    `SELECT ${SELECT_COLUMNS}
       FROM location_fixed_costs fc
       JOIN locations l ON l.id = fc.location_id
      WHERE l.user_id = ? ${locationClause}
      ORDER BY l.name, fc.id`,
    params,
  );
  return rows;
}

export async function findById(userId, id) {
  const [rows] = await db.query(
    `SELECT ${SELECT_COLUMNS}
       FROM location_fixed_costs fc
       JOIN locations l ON l.id = fc.location_id
      WHERE l.user_id = ? AND fc.id = ?`,
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function create(userId, { locationId, description, amount }) {
  const [locations] = await db.query(
    'SELECT id FROM locations WHERE id = ? AND user_id = ?',
    [locationId, userId],
  );
  if (locations.length === 0) return null;

  const [result] = await db.query(
    'INSERT INTO location_fixed_costs (location_id, description, amount) VALUES (?, ?, ?)',
    [locationId, description, amount],
  );
  return findById(userId, result.insertId);
}

export async function update(userId, id, { description, amount }) {
  const [result] = await db.query(
    `UPDATE location_fixed_costs fc
       JOIN locations l ON l.id = fc.location_id
        SET fc.description = ?, fc.amount = ?
      WHERE fc.id = ? AND l.user_id = ?`,
    [description, amount, id, userId],
  );
  return result.affectedRows === 0 ? null : findById(userId, id);
}

export async function remove(userId, id) {
  const [result] = await db.query(
    `DELETE fc
       FROM location_fixed_costs fc
       JOIN locations l ON l.id = fc.location_id
      WHERE fc.id = ? AND l.user_id = ?`,
    [id, userId],
  );
  return result.affectedRows > 0;
}
