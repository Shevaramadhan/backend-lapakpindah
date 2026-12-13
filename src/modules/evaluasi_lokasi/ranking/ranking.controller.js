import * as repository from './ranking.repository.js';
import { validateDateRange } from './ranking.validator.js';

export async function list(req, res) {
  const range = validateDateRange(req.query);
  const ranking = await repository.getRanking(req.userId, range);
  res.json(ranking);
}
