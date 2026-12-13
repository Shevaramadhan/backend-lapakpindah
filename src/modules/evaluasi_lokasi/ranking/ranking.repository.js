import { db } from '../../../config/db.js';

export async function getRanking(userId, { from = null, to = null } = {}) {
  const sessionFilters = ['s.user_id = ?'];
  const params = [userId];

  if (from) {
    sessionFilters.push('s.opened_at >= ?');
    params.push(`${from} 00:00:00`);
  }
  if (to) {
    sessionFilters.push('s.opened_at < DATE_ADD(?, INTERVAL 1 DAY)');
    params.push(`${to} 00:00:00`);
  }

  params.push(userId);

  const [rows] = await db.query(
    `SELECT
       l.id AS locationId,
       l.name AS locationName,
       COUNT(sp.session_id) AS sessionCount,
       COALESCE(SUM(sp.session_sales), 0) AS totalSales,
       COALESCE(SUM(sp.session_expense), 0) AS totalExpense
     FROM locations l
     LEFT JOIN (
       SELECT
         s.id AS session_id,
         s.location_id,
         COALESCE(sa.total_sales, 0) AS session_sales,
         COALESCE(ex.total_expense, 0) AS session_expense
       FROM sales_sessions s
       LEFT JOIN (
         SELECT session_id, SUM(quantity * unit_price) AS total_sales
         FROM sales
         GROUP BY session_id
       ) sa ON sa.session_id = s.id
       LEFT JOIN (
         SELECT session_id, SUM(amount) AS total_expense
         FROM expenses
         GROUP BY session_id
       ) ex ON ex.session_id = s.id
       WHERE ${sessionFilters.join(' AND ')}
     ) sp ON sp.location_id = l.id
     WHERE l.user_id = ?
     GROUP BY l.id, l.name`,
    params,
  );

  const items = rows.map((row) => {
    const sessionCount = Number(row.sessionCount);
    const totalSales = Number(row.totalSales);
    const totalExpense = Number(row.totalExpense);
    const profit = totalSales - totalExpense;
    const averageProfitPerSession =
      sessionCount > 0 ? Math.round(profit / sessionCount) : 0;

    return {
      locationId: Number(row.locationId),
      locationName: row.locationName,
      sessionCount,
      totalSales,
      totalExpense,
      profit,
      averageProfitPerSession,
    };
  });

  items.sort(
    (a, b) =>
      b.averageProfitPerSession - a.averageProfitPerSession ||
      b.profit - a.profit ||
      a.locationName.localeCompare(b.locationName),
  );

  return items;
}
