import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  getServices,
  createService,
  updateService
} from '../controllers/serviceController.js';

const router = Router();

router.use(protect);
router.get('/', getServices);
router.post('/', createService);
router.patch('/:id', updateService);

export default router;
