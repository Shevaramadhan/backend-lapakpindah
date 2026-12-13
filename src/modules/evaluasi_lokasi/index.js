import { Router } from 'express';
import * as ranking from './ranking/ranking.controller.js';
import * as report from './report/report.controller.js';
import * as targets from './targets/target.controller.js';
import * as trend from './trend/trend.controller.js';

export const evaluasiLokasiRoutes = Router();

evaluasiLokasiRoutes.get('/evaluation/ranking', ranking.list);

evaluasiLokasiRoutes.get('/evaluation/trend', trend.show);

evaluasiLokasiRoutes.get('/evaluation/report', report.show);

evaluasiLokasiRoutes.get('/profit-targets', targets.list);
evaluasiLokasiRoutes.post('/profit-targets', targets.create);
evaluasiLokasiRoutes.put('/profit-targets/:id', targets.update);
evaluasiLokasiRoutes.delete('/profit-targets/:id', targets.remove);
