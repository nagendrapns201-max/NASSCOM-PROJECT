import express from 'express';
import {
  createBooking,
  getMyBookings,
  getOrganizerBookings,
  getBookingById,
  updateBookingStatus
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/organizer', protect, authorize('organizer', 'admin'), getOrganizerBookings);
router.get('/:id', protect, getBookingById);
router.patch('/:id/status', protect, updateBookingStatus);

export default router;
