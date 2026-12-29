import { Router } from 'express';
import {
  getOverview,
  getDonations,
  getChanting,
  getLocation,
  getOccupation,
  getConnection,
  getConnectedSince,
} from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { cacheMiddleware } from '../middleware/cache.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/overview', cacheMiddleware(300), getOverview);
router.get('/donations', cacheMiddleware(300), getDonations);
router.get('/chanting', cacheMiddleware(300), getChanting);
router.get('/location', cacheMiddleware(300), getLocation);
router.get('/occupation', cacheMiddleware(300), getOccupation);
router.get('/connection', cacheMiddleware(300), getConnection);
router.get('/connected-since', cacheMiddleware(300), getConnectedSince);

export default router;
