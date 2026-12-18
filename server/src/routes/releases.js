import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  getReleases,
  createRelease,
  updateChecklist,
  transitionRelease,
  getReleaseById
} from '../controllers/releaseController.js';

const router = Router();

router.use(protect);

router.get('/', getReleases);
router.post('/', createRelease);
router.get('/:id', getReleaseById);
router.patch('/:id/checklist', updateChecklist);
router.post('/:id/transition', transitionRelease);

export default router;
