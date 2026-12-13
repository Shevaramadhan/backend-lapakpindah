import assert from 'node:assert/strict';
import test from 'node:test';
import { applyFixedCosts } from '../../src/modules/pengeluaran/fixed_costs/apply-fixed-costs.js';

test('applyFixedCosts menyalin biaya tetap lokasi ke expenses dengan is_fixed_cost = 1', async () => {
  const queries = [];
  const mockConnection = {
    async query(sql, params) {
      queries.push({ sql, params });
      return [{ affectedRows: 2 }];
    },
  };

  const recordedAt = new Date('2026-12-12T06:00:00.000Z');
  await applyFixedCosts(mockConnection, {
    sessionId: 12,
    locationId: 4,
    recordedAt,
  });

  assert.equal(queries.length, 1);
  assert.match(queries[0].sql, /INSERT INTO expenses/i);
  assert.match(queries[0].sql, /'sewaRetribusi',\s*1/i);
  assert.match(queries[0].sql, /FROM location_fixed_costs/i);
  assert.deepEqual(queries[0].params, [12, recordedAt, 4]);
});

test('applyFixedCosts mengisi timestamp otomatis jika recordedAt tidak dikirim', async () => {
  const queries = [];
  const mockConnection = {
    async query(sql, params) {
      queries.push({ sql, params });
      return [{ affectedRows: 0 }];
    },
  };

  await applyFixedCosts(mockConnection, {
    sessionId: 7,
    locationId: 3,
  });

  assert.equal(queries.length, 1);
  assert.equal(queries[0].params[0], 7);
  assert.ok(queries[0].params[1] instanceof Date);
  assert.equal(queries[0].params[2], 3);
});
