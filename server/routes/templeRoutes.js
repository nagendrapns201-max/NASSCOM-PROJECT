import express from 'express';
import {
  getTemples,
  getMyTemples,
  getTempleBackdrop,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple
} from '../controllers/templeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getTemples);
router.get('/my', protect, authorize('organizer', 'admin'), getMyTemples);
router.get('/:id/backdrop', getTempleBackdrop);
router.get('/:id', getTempleById);

router.post(
  '/',
  protect,
  authorize('organizer', 'admin'),
  upload.single('image'),
  createTemple
);

router.put(
  '/:id',
  protect,
  authorize('organizer', 'admin'),
  upload.single('image'),
  updateTemple
);

router.delete('/:id', protect, authorize('organizer', 'admin'), deleteTemple);

export default router;
