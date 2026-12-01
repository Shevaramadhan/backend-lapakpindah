import { db } from '../../../config/db.js';

const SELECT_COLUMNS = `
  e.id,
  e.session_id AS sessionId,
  e.description,
  e.amount,
  e.category,
  e.receipt_photo_url AS receiptPhotoUrl,
  e.is_fixed_cost AS isFixedCost,
  e.recorded_at AS recordedAt
`;

function mapExpense(row) {
  return {
    ...row,
    isFixedCost: Boolean(row.isFixedCost),
  };
}

export async function sessionBelongsToUser(userId, sessionId) {
  const [rows] = await db.query(
    'SELECT id FROM sales_sessions WHERE id = ? AND user_id = ?',
    [sessionId, userId],
  );
  return rows.length > 0;
}

export async function findBySession(userId, sessionId) {
  const [rows] = await db.query(
    `SELECT ${SELECT_COLUMNS}
       FROM expenses e
       JOIN sales_sessions s ON s.id = e.session_id
      WHERE s.user_id = ? AND e.session_id = ?
      ORDER BY e.recorded_at DESC, e.id DESC`,
    [userId, sessionId],
  );
  return rows.map(mapExpense);
}

export async function findById(userId, id) {
  const [rows] = await db.query(
    `SELECT ${SELECT_COLUMNS}
       FROM expenses e
       JOIN sales_sessions s ON s.id = e.session_id
      WHERE s.user_id = ? AND e.id = ?`,
    [userId, id],
  );
  return rows[0] ? mapExpense(rows[0]) : null;
}

export async function findHistoryGrouped(userId) {
  const [sessions] = await db.query(
    `SELECT s.id, s.location_id AS locationId, l.name AS locationName,
            s.opened_at AS openedAt, s.planned_close_at AS plannedCloseAt
       FROM sales_sessions s
       JOIN locations l ON l.id = s.location_id
      WHERE s.user_id = ?
      ORDER BY s.opened_at DESC, s.id DESC`,
    [userId],
  );
  if (sessions.length === 0) return [];

  const [expenseRows] = await db.query(
    `SELECT ${SELECT_COLUMNS}
       FROM expenses e
       JOIN sales_sessions s ON s.id = e.session_id
      WHERE s.user_id = ?
      ORDER BY e.recorded_at DESC, e.id DESC`,
    [userId],
  );

  const bySession = new Map();
  for (const row of expenseRows) {
    const expense = mapExpense(row);
    const list = bySession.get(expense.sessionId) ?? [];
    list.push(expense);
    bySession.set(expense.sessionId, list);
  }

  return sessions
    .map((session) => {
      const expenses = bySession.get(session.id) ?? [];
      if (expenses.length === 0) return null;
      const total = expenses.reduce((sum, item) => sum + item.amount, 0);
      return { session, expenses, total };
    })
    .filter(Boolean);
}

export async function create(userId, sessionId, { description, amount, category }) {
  const recordedAt = new Date();
  const [result] = await db.query(
    `INSERT INTO expenses (session_id, description, amount, category, is_fixed_cost, recorded_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [sessionId, description, amount, category, recordedAt],
  );
  return findById(userId, result.insertId);
}

export async function update(userId, id, { description, amount, category }) {
  const [result] = await db.query(
    `UPDATE expenses e
       JOIN sales_sessions s ON s.id = e.session_id
        SET e.description = ?, e.amount = ?, e.category = ?
      WHERE e.id = ? AND s.user_id = ?`,
    [description, amount, category, id, userId],
  );
  return result.affectedRows === 0 ? null : findById(userId, id);
}

export async function updateReceiptUrl(userId, id, receiptPhotoUrl) {
  const [result] = await db.query(
    `UPDATE expenses e
       JOIN sales_sessions s ON s.id = e.session_id
        SET e.receipt_photo_url = ?
      WHERE e.id = ? AND s.user_id = ?`,
    [receiptPhotoUrl, id, userId],
  );
  return result.affectedRows === 0 ? null : findById(userId, id);
}

export async function remove(userId, id) {
  const [result] = await db.query(
    `DELETE e
       FROM expenses e
       JOIN sales_sessions s ON s.id = e.session_id
      WHERE e.id = ? AND s.user_id = ?`,
    [id, userId],
  );
  return result.affectedRows > 0;
}
