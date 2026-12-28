import { Router } from 'express';
import { publicRegisterDevotee } from '../controllers/public.controller.js';

const router = Router();

// POST /api/public/register — unauthenticated devotee self-registration
router.post('/register', publicRegisterDevotee);

export default router;
