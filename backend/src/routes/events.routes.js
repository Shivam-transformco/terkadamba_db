import { Router } from 'express';
import { getUpcomingEvents, lookupDate, getMonthlySummary } from '../controllers/events.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { cacheMiddleware } from '../middleware/cache.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/upcoming', cacheMiddleware(120), getUpcomingEvents);
router.get('/lookup', cacheMiddleware(120), lookupDate);
router.get('/monthly-summary', cacheMiddleware(120), getMonthlySummary);

export default router;
