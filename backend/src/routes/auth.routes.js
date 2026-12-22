import { Router } from 'express';
import { register, login, refresh, logout, getMe, getUsers, updateUser } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authenticate, authorize('admin'), validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);
router.get('/users', authenticate, authorize('admin'), getUsers);
router.put('/users/:id', authenticate, authorize('admin'), updateUser);

export default router;
