import crypto from 'crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Temple from '../models/Temple.js';
import DarshanService from '../models/DarshanService.js';

const generateBookingCode = () => {
  return 'DE-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

const getDayBounds = (dateInput) => {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end };
};

// @desc    Create a new darshan booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const {
      templeId,
      darshanServiceId,
      devoteeName,
      devoteePhone,
      devoteeEmail,
      visitDate,
      ticketQuantity,
      notes
    } = req.body;

    if (!templeId || !darshanServiceId || !devoteeName || !devoteePhone || !visitDate) {
      res.status(400);
      throw new Error('Please provide all required booking details');
    }

    const quantity = parseInt(ticketQuantity, 10);
    if (Number.isNaN(quantity) || quantity < 1 || quantity > 20) {
      res.status(400);
      throw new Error('Ticket quantity must be between 1 and 20');
    }

    const bounds = getDayBounds(visitDate);
    if (!bounds) {
      res.status(400);
      throw new Error('Invalid visit date');
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    if (bounds.start < todayStart) {
      res.status(400);
      throw new Error('Visit date cannot be in the past');
    }

    const temple = await Temple.findById(templeId);
    if (!temple || !temple.isActive) {
      res.status(404);
      throw new Error('Temple not found or currently inactive');
    }

    const service = await DarshanService.findById(darshanServiceId);
    if (!service || !service.isActive || service.temple.toString() !== temple._id.toString()) {
      res.status(404);
      throw new Error('Selected darshan service is unavailable for this temple');
    }

    // Check remaining daily capacity using MongoDB Aggregation
    const [capacityAgg] = await Booking.aggregate([
      {
        $match: {
          darshanService: new mongoose.Types.ObjectId(service._id),
          visitDate: { $gte: bounds.start, $lte: bounds.end },
          status: { $ne: 'Cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          bookedTickets: { $sum: '$ticketQuantity' }
        }
      }
    ]);

    const alreadyBooked = capacityAgg?.bookedTickets || 0;
    if (alreadyBooked + quantity > service.capacityPerDay) {
      const remaining = Math.max(0, service.capacityPerDay - alreadyBooked);
      res.status(400);
      throw new Error(
        `Insufficient darshan slots for selected date. Only ${remaining} ticket(s) remaining.`
      );
    }

    const bookingCode = generateBookingCode();
    const totalAmount = service.price * quantity;
    const visitIsoDate = bounds.start.toISOString().split('T')[0];

    const qrPayload = JSON.stringify({
      bookingCode,
      temple: temple.name,
      city: temple.city,
      category: service.category,
      title: service.title,
      devoteeName: devoteeName.trim(),
      visitDate: visitIsoDate,
      slotTiming: service.slotTiming,
      ticketQuantity: quantity,
      totalAmount
    });

    const booking = await Booking.create({
      bookingCode,
      devotee: req.user._id,
      temple: temple._id,
      darshanService: service._id,
      darshanCategory: service.category,
      darshanTitle: service.title,
      pricePerTicket: service.price,
      devoteeName: devoteeName.trim(),
      devoteePhone: devoteePhone.trim(),
      devoteeEmail: devoteeEmail?.trim() || req.user.email,
      visitDate: bounds.start,
      slotTiming: service.slotTiming,
      ticketQuantity: quantity,
      totalAmount,
      qrData: qrPayload,
      notes: notes || ''
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('temple', 'name location city state image timings')
      .populate('darshanService', 'category title price slotTiming');

    res.status(201).json({
      success: true,
      message: 'Darshan booking confirmed successfully',
      data: populatedBooking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in devotee's booking history
// @route   GET /api/bookings/my
// @access  Private
export const getMyBookings = async (req, res, next) => {
  try {
    const { status = '', search = '', page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const query = { devotee: req.user._id };
    if (status && ['Confirmed', 'Checked-In', 'Cancelled'].includes(status)) {
      query.status = status;
    }
    if (search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      query.$or = [
        { bookingCode: regex },
        { devoteeName: regex },
        { darshanCategory: regex }
      ];
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('temple', 'name location city state image timings')
      .populate('darshanService', 'category title price slotTiming')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({
      success: true,
      data: bookings,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings for organizer's temples (with MongoDB aggregation analytics)
// @route   GET /api/bookings/organizer
// @access  Private (Organizer / Admin)
export const getOrganizerBookings = async (req, res, next) => {
  try {
    const { templeId = '', status = '', search = '', page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    let allowedTempleIds = [];
    if (req.user.role === 'admin') {
      const allTemples = await Temple.find({}).select('_id');
      allowedTempleIds = allTemples.map((t) => t._id);
    } else {
      const myTemples = await Temple.find({ organizer: req.user._id }).select('_id');
      allowedTempleIds = myTemples.map((t) => t._id);
    }

    if (templeId) {
      const requestedId = allowedTempleIds.find((id) => id.toString() === templeId);
      allowedTempleIds = requestedId ? [requestedId] : [];
    }

    const baseMatch = { temple: { $in: allowedTempleIds } };

    // Aggregate KPI stats across organizer's temples
    const [statsAgg] = await Booking.aggregate([
      { $match: baseMatch },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalBookings: { $sum: 1 },
                confirmedCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, 1, 0] }
                },
                checkedInCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'Checked-In'] }, 1, 0] }
                },
                cancelledCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
                },
                totalTickets: {
                  $sum: {
                    $cond: [{ $ne: ['$status', 'Cancelled'] }, '$ticketQuantity', 0]
                  }
                },
                totalRevenue: {
                  $sum: {
                    $cond: [{ $ne: ['$status', 'Cancelled'] }, '$totalAmount', 0]
                  }
                }
              }
            }
          ],
          byCategory: [
            { $match: { status: { $ne: 'Cancelled' } } },
            {
              $group: {
                _id: '$darshanCategory',
                bookings: { $sum: 1 },
                tickets: { $sum: '$ticketQuantity' },
                revenue: { $sum: '$totalAmount' }
              }
            },
            { $sort: { revenue: -1 } }
          ]
        }
      }
    ]);

    const query = { ...baseMatch };
    if (status && ['Confirmed', 'Checked-In', 'Cancelled'].includes(status)) {
      query.status = status;
    }
    if (search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      query.$or = [
        { bookingCode: regex },
        { devoteeName: regex },
        { devoteePhone: regex },
        { darshanCategory: regex }
      ];
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('temple', 'name city state')
      .populate('devotee', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const summary = statsAgg?.summary?.[0] || {
      totalBookings: 0,
      confirmedCount: 0,
      checkedInCount: 0,
      cancelledCount: 0,
      totalTickets: 0,
      totalRevenue: 0
    };

    res.json({
      success: true,
      data: bookings,
      stats: {
        ...summary,
        byCategory: statsAgg?.byCategory || []
      },
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking details
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('temple', 'name location city state image timings organizer')
      .populate('darshanService', 'category title price slotTiming')
      .populate('devotee', 'name email phone');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isDevoteeOwner = booking.devotee?._id.toString() === req.user._id.toString();
    const isTempleOrganizer =
      booking.temple?.organizer?.toString() === req.user._id.toString();

    if (!isDevoteeOwner && !isTempleOrganizer && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (Cancel by devotee/organizer/admin, Check-In by organizer/admin)
// @route   PATCH /api/bookings/:id/status
// @access  Private
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Confirmed', 'Checked-In', 'Cancelled'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status value');
    }

    const booking = await Booking.findById(req.params.id).populate('temple', 'organizer');
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isDevoteeOwner = booking.devotee.toString() === req.user._id.toString();
    const isTempleOrganizer =
      booking.temple?.organizer?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isDevoteeOwner && !isTempleOrganizer && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to update this booking');
    }

    if (isDevoteeOwner && !isTempleOrganizer && !isAdmin) {
      if (status !== 'Cancelled') {
        res.status(403);
        throw new Error('Devotees can only cancel confirmed bookings');
      }
      if (booking.status !== 'Confirmed') {
        res.status(400);
        throw new Error(`Cannot cancel a booking that is already ${booking.status}`);
      }
    }

    booking.status = status;
    await booking.save();

    res.json({
      success: true,
      message: `Booking marked as ${status}`,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
