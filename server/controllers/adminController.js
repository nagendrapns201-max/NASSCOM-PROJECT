import User from '../models/User.js';
import Temple from '../models/Temple.js';
import DarshanService from '../models/DarshanService.js';
import Booking from '../models/Booking.js';

// @desc    Get platform-wide analytics using MongoDB Aggregation Framework
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getPlatformStats = async (req, res, next) => {
  try {
    const [userStats, templeStats, serviceStats, bookingAgg] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: '$role',
            total: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        }
      ]),
      Temple.aggregate([
        {
          $group: {
            _id: null,
            totalTemples: { $sum: 1 },
            activeTemples: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        }
      ]),
      DarshanService.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            avgPrice: { $avg: '$price' }
          }
        }
      ]),
      Booking.aggregate([
        {
          $facet: {
            overview: [
              {
                $group: {
                  _id: null,
                  totalBookings: { $sum: 1 },
                  confirmedBookings: {
                    $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, 1, 0] }
                  },
                  checkedInBookings: {
                    $sum: { $cond: [{ $eq: ['$status', 'Checked-In'] }, 1, 0] }
                  },
                  cancelledBookings: {
                    $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
                  },
                  totalTicketsSold: {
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
            ],
            topTemples: [
              { $match: { status: { $ne: 'Cancelled' } } },
              {
                $group: {
                  _id: '$temple',
                  bookings: { $sum: 1 },
                  tickets: { $sum: '$ticketQuantity' },
                  revenue: { $sum: '$totalAmount' }
                }
              },
              { $sort: { revenue: -1, bookings: -1 } },
              { $limit: 5 },
              {
                $lookup: {
                  from: 'temples',
                  localField: '_id',
                  foreignField: '_id',
                  as: 'templeInfo'
                }
              },
              { $unwind: { path: '$templeInfo', preserveNullAndEmptyArrays: true } },
              {
                $project: {
                  _id: 1,
                  name: '$templeInfo.name',
                  city: '$templeInfo.city',
                  bookings: 1,
                  tickets: 1,
                  revenue: 1
                }
              }
            ]
          }
        }
      ])
    ]);

    const rolesMap = { devotee: { total: 0, active: 0 }, organizer: { total: 0, active: 0 }, admin: { total: 0, active: 0 } };
    userStats.forEach((item) => {
      rolesMap[item._id] = { total: item.total, active: item.active };
    });

    const bookingFacet = bookingAgg[0] || {};

    res.json({
      success: true,
      data: {
        users: rolesMap,
        temples: templeStats[0] || { totalTemples: 0, activeTemples: 0 },
        servicesByCategory: serviceStats,
        bookings: bookingFacet.overview?.[0] || {
          totalBookings: 0,
          confirmedBookings: 0,
          checkedInBookings: 0,
          cancelledBookings: 0,
          totalTicketsSold: 0,
          totalRevenue: 0
        },
        revenueByCategory: bookingFacet.byCategory || [],
        topTemples: bookingFacet.topTemples || []
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users (devotees, organizers, admins)
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
  try {
    const { role = '', status = '', search = '', page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const query = {};
    if (role && ['devotee', 'organizer', 'admin'].includes(role)) {
      query.role = role;
    }
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    if (search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      query.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { organizationName: regex }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({
      success: true,
      data: users,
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

// @desc    Update devotee or organizer information
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
export const updateUserByAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, email, phone, address, organizationName, role, isActive } = req.body;

    if (
      user._id.toString() === req.user._id.toString() &&
      (isActive === false || (role && role !== 'admin'))
    ) {
      res.status(400);
      throw new Error('You cannot deactivate or demote your own admin account');
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (organizationName !== undefined) user.organizationName = organizationName;
    if (role !== undefined && ['devotee', 'organizer', 'admin'].includes(role)) {
      user.role = role;
    }
    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    const updated = await user.save();
    const userObj = updated.toObject();
    delete userObj.password;

    res.json({
      success: true,
      message: 'User updated successfully',
      data: userObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user account
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUserByAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own account');
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
