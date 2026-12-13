import { findActiveSession } from '../../../shared/active-session.js';
import { parseId } from '../../../shared/validate.js';
import * as repository from './session.repository.js';
import {
  validateCloseSession,
  validateCorrectTimes,
  validateOpenSession,
} from './session.validator.js';

export async function active(req, res) {
  res.json(await findActiveSession(req.userId));
}

export async function list(req, res) {
  const locationId = req.query.locationId === undefined ? null : parseId(req.query.locationId);
  res.json(await repository.findAll(req.userId, { locationId }));
}

export async function open(req, res) {
  const session = await repository.open(req.userId, validateOpenSession(req.body));
  res.status(201).json(session);
}

export async function close(req, res) {
  const id = parseId(req.params.id);
  res.json(await repository.close(req.userId, id, validateCloseSession(req.body)));
}

export async function correct(req, res) {
  const id = parseId(req.params.id);
  res.json(await repository.correctTimes(req.userId, id, validateCorrectTimes(req.body)));
}
