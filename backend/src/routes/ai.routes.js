import { Router } from 'express';
import { aiQuery } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  message: {
    success: false,
    message: 'Too many AI queries. Please wait a moment.',
  },
});

router.use(authenticate);
router.post('/query', aiLimiter, aiQuery);

export default router;
