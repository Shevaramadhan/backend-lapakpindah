import { Router } from 'express';
import * as locations from './locations/location.controller.js';
import * as sessions from './sessions/session.controller.js';

export const sesiLokasiRoutes = Router();

sesiLokasiRoutes.get('/locations', locations.list);
sesiLokasiRoutes.get('/locations/:id', locations.show);
sesiLokasiRoutes.post('/locations', locations.create);
sesiLokasiRoutes.put('/locations/:id', locations.update);
sesiLokasiRoutes.delete('/locations/:id', locations.remove);

sesiLokasiRoutes.get('/sessions/active', sessions.active);
sesiLokasiRoutes.get('/sessions', sessions.list);
sesiLokasiRoutes.post('/sessions', sessions.open);
sesiLokasiRoutes.post('/sessions/:id/close', sessions.close);
sesiLokasiRoutes.put('/sessions/:id', sessions.correct);
