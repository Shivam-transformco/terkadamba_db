import { Router } from 'express';
import multer from 'multer';
import {
  getDevotees,
  getDevotee,
  createDevotee,
  updateDevotee,
  deleteDevotee,
  bulkImport,
  exportDevotees,
} from '../controllers/devotee.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { cacheMiddleware } from '../middleware/cache.middleware.js';
import { createDevoteeSchema, updateDevoteeSchema } from '../validators/devotee.validator.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes require authentication
router.use(authenticate);

router.get('/', cacheMiddleware(300), getDevotees);
router.get('/export', exportDevotees);
router.get('/:id', getDevotee);
router.post('/', authorize('admin'), validate(createDevoteeSchema), createDevotee);
router.put('/:id', authorize('admin'), validate(updateDevoteeSchema), updateDevotee);
router.delete('/:id', authorize('admin'), deleteDevotee);
router.post('/bulk-import', authorize('admin'), upload.single('file'), bulkImport);

export default router;
