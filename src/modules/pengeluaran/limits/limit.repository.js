import { db } from '../../../config/db.js';

export async function findBySession(userId, sessionId) {
  const [rows] = await db.query(
    `SELECT l.session_id AS sessionId,
            l.limit_amount AS limitAmount,
            s.limit_notified AS notified,
            (SELECT COALESCE(SUM(e.amount), 0)
               FROM expenses e
              WHERE e.session_id = s.id) AS totalExpense
       FROM expense_limits l
       JOIN sales_sessions s ON s.id = l.session_id
      WHERE s.user_id = ? AND l.session_id = ?`,
    [userId, sessionId],
  );

  const row = rows[0];
  if (!row) return null;

  const limitAmount = Number(row.limitAmount);
  const totalExpense = Number(row.totalExpense);
  return {
    sessionId: row.sessionId,
    limitAmount,
    totalExpense,
    remaining: Math.max(0, limitAmount - totalExpense),
    notified: Boolean(row.notified),
  };
}

export async function upsert(userId, sessionId, { limitAmount }) {
  await db.query(
    `INSERT INTO expense_limits (session_id, limit_amount)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE limit_amount = VALUES(limit_amount)`,
    [sessionId, limitAmount],
  );
  return findBySession(userId, sessionId);
}

export async function markNotified(userId, sessionId) {
  await db.query(
    'UPDATE sales_sessions SET limit_notified = 1 WHERE id = ? AND user_id = ?',
    [sessionId, userId],
  );
}
