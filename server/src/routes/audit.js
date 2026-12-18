import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getAuditEvents } from '../controllers/auditController.js';

const router = Router();

router.use(protect);
router.get('/', getAuditEvents);

export default router;
