export async function applyFixedCosts(connection, { sessionId, locationId, recordedAt }) {
  const timestamp = recordedAt ? new Date(recordedAt) : new Date();
  await connection.query(
    `INSERT INTO expenses (session_id, description, amount, category, is_fixed_cost, recorded_at)
     SELECT ?, description, amount, 'sewaRetribusi', 1, ?
       FROM location_fixed_costs
      WHERE location_id = ?
      ORDER BY id`,
    [sessionId, timestamp, locationId],
  );
}
