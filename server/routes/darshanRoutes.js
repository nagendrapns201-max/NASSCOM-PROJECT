import express from 'express';
import {
  getDarshansByTemple,
  createDarshanService,
  updateDarshanService,
  deleteDarshanService
} from '../controllers/darshanController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/temple/:templeId', getDarshansByTemple);
router.post('/', protect, authorize('organizer', 'admin'), createDarshanService);
router.put('/:id', protect, authorize('organizer', 'admin'), updateDarshanService);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteDarshanService);

export default router;
