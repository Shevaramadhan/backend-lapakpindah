import { requireActiveSession } from '../../../shared/active-session.js';
import * as repository from './limit.repository.js';
import { validateExpenseLimit } from './limit.validator.js';

export async function show(req, res) {
  const session = await requireActiveSession(req.userId);
  res.json(await repository.findBySession(req.userId, session.id));
}

export async function upsert(req, res) {
  const session = await requireActiveSession(req.userId);
  const data = validateExpenseLimit(req.body);
  const limit = await repository.upsert(req.userId, session.id, data);
  res.json(limit);
}

export async function markNotified(req, res) {
  const session = await requireActiveSession(req.userId);
  await repository.markNotified(req.userId, session.id);
  res.status(204).end();
}
