import { HttpError } from '../../../shared/http-error.js';
import { parseId } from '../../../shared/validate.js';
import * as repository from './fixed-cost.repository.js';
import { validateCreateFixedCost, validateUpdateFixedCost } from './fixed-cost.validator.js';

export async function list(req, res) {
  const rawLocationId = req.query.locationId;
  const locationId =
    rawLocationId !== undefined && rawLocationId !== '' ? parseId(rawLocationId) : null;
  res.json(await repository.findAll(req.userId, locationId));
}

export async function create(req, res) {
  const data = validateCreateFixedCost(req.body);
  const fixedCost = await repository.create(req.userId, data);
  if (!fixedCost) throw new HttpError(404, 'Lokasi tidak ditemukan');
  res.status(201).json(fixedCost);
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  const data = validateUpdateFixedCost(req.body);
  const fixedCost = await repository.update(req.userId, id, data);
  if (!fixedCost) throw new HttpError(404, 'Biaya tetap tidak ditemukan');
  res.json(fixedCost);
}

export async function remove(req, res) {
  const deleted = await repository.remove(req.userId, parseId(req.params.id));
  if (!deleted) throw new HttpError(404, 'Biaya tetap tidak ditemukan');
  res.status(204).end();
}
