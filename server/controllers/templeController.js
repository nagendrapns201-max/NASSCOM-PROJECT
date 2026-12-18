import fs from 'fs';
import mongoose from 'mongoose';
import Temple from '../models/Temple.js';
import DarshanService from '../models/DarshanService.js';

const verifyTempleAccess = async (templeId, user) => {
  const temple = await Temple.findById(templeId);
  if (!temple) {
    const err = new Error('Temple not found');
    err.statusCode = 404;
    throw err;
  }
  const isOwner = temple.organizer.toString() === user._id.toString();
  if (!isOwner && user.role !== 'admin') {
    const err = new Error('Not authorized to modify this temple');
    err.statusCode = 403;
    throw err;
  }
  return temple;
};

// @desc    Get all temples with search, filters, pagination & darshan summary
// @route   GET /api/temples
// @access  Public
export const getTemples = async (req, res, next) => {
  try {
    const {
      search = '',
      city = '',
      state = '',
      includeInactive = 'false',
      page = 1,
      limit = 9
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const matchStage = {};
    if (includeInactive !== 'true') {
      matchStage.isActive = true;
    }
    if (city.trim()) {
      matchStage.city = { $regex: city.trim(), $options: 'i' };
    }
    if (state.trim()) {
      matchStage.state = { $regex: state.trim(), $options: 'i' };
    }
    if (search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      matchStage.$or = [
        { name: regex },
        { deity: regex },
        { location: regex },
        { city: regex },
        { state: regex },
        { description: regex }
      ];
    }

    const [aggregated] = await Temple.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          items: [
            { $skip: skip },
            { $limit: limitNum },
            {
              $lookup: {
                from: 'darshanservices',
                let: { templeId: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $and: [
                          { $eq: ['$temple', '$$templeId'] },
                          { $eq: ['$isActive', true] }
                        ]
                      }
                    }
                  },
                  {
                    $project: {
                      category: 1,
                      title: 1,
                      price: 1,
                      slotTiming: 1
                    }
                  }
                ],
                as: 'darshans'
              }
            },
            {
              $lookup: {
                from: 'users',
                localField: 'organizer',
                foreignField: '_id',
                pipeline: [{ $project: { name: 1, organizationName: 1 } }],
                as: 'organizerInfo'
              }
            },
            {
              $addFields: {
                organizer: { $arrayElemAt: ['$organizerInfo', 0] },
                darshanCount: { $size: '$darshans' },
                startingPrice: {
                  $cond: {
                    if: { $gt: [{ $size: '$darshans' }, 0] },
                    then: { $min: '$darshans.price' },
                    else: null
                  }
                }
              }
            },
            { $project: { organizerInfo: 0, backdrop: 0 } }
          ],
          totalCount: [{ $count: 'count' }]
        }
      }
    ]);

    const temples = aggregated?.items || [];
    const total = aggregated?.totalCount?.[0]?.count || 0;
    const cities = await Temple.distinct('city', { isActive: true });

    res.json({
      success: true,
      data: temples,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
        cities: cities.sort()
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get temples managed by the logged-in organizer (or all for admin)
// @route   GET /api/temples/my
// @access  Private (Organizer / Admin)
export const getMyTemples = async (req, res, next) => {
  try {
    const matchStage =
      req.user.role === 'admin'
        ? {}
        : { organizer: new mongoose.Types.ObjectId(req.user._id) };

    const temples = await Temple.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: 'darshanservices',
          localField: '_id',
          foreignField: 'temple',
          as: 'darshans'
        }
      },
      {
        $lookup: {
          from: 'bookings',
          localField: '_id',
          foreignField: 'temple',
          as: 'bookings'
        }
      },
      {
        $addFields: {
          darshanCount: { $size: '$darshans' },
          bookingCount: {
            $size: {
              $filter: {
                input: '$bookings',
                as: 'b',
                cond: { $ne: ['$$b.status', 'Cancelled'] }
              }
            }
          },
          totalRevenue: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$bookings',
                    as: 'b',
                    cond: { $ne: ['$$b.status', 'Cancelled'] }
                  }
                },
                as: 'activeBooking',
                in: '$$activeBooking.totalAmount'
              }
            }
          }
        }
      },
      { $project: { bookings: 0 } }
    ]);

    res.json({
      success: true,
      data: temples
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Serve temple backdrop image stored in MongoDB
// @route   GET /api/temples/:id/backdrop
// @access  Public
export const getTempleBackdrop = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id).select(
      '+backdrop.data backdrop.contentType'
    );
    if (!temple || !temple.backdrop?.data) {
      res.status(404);
      throw new Error('Temple backdrop image not found');
    }
    res.set('Content-Type', temple.backdrop.contentType || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(temple.backdrop.data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single temple details with darshan services
// @route   GET /api/temples/:id
// @access  Public
export const getTempleById = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id).populate(
      'organizer',
      'name email organizationName phone'
    );

    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }

    const serviceQuery = { temple: temple._id };
    if (req.query.includeInactive !== 'true') {
      serviceQuery.isActive = true;
    }

    const darshans = await DarshanService.find(serviceQuery).sort({ price: 1 });

    res.json({
      success: true,
      data: {
        ...temple.toObject(),
        darshans
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a temple profile
// @route   POST /api/temples
// @access  Private (Organizer / Admin)
export const createTemple = async (req, res, next) => {
  try {
    const {
      name,
      deity,
      location,
      city,
      state,
      description,
      timings,
      contactPhone,
      contactEmail,
      imageUrl
    } = req.body;

    const temple = new Temple({
      name,
      deity,
      location,
      city,
      state,
      description,
      timings: timings || '05:00 AM - 09:00 PM',
      contactPhone,
      contactEmail,
      image: imageUrl?.trim() || '/uploads/default-temple.svg',
      organizer: req.user._id
    });

    if (req.file) {
      temple.backdrop = {
        data: fs.readFileSync(req.file.path),
        contentType: req.file.mimetype || 'image/jpeg'
      };
      temple.image = `/api/temples/${temple._id}/backdrop`;
    }

    await temple.save();

    res.status(201).json({
      success: true,
      message: 'Temple created successfully',
      data: temple
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update temple profile
// @route   PUT /api/temples/:id
// @access  Private (Organizer owner / Admin)
export const updateTemple = async (req, res, next) => {
  try {
    const temple = await verifyTempleAccess(req.params.id, req.user);

    const updatableFields = [
      'name',
      'deity',
      'location',
      'city',
      'state',
      'description',
      'timings',
      'contactPhone',
      'contactEmail'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        temple[field] = req.body[field];
      }
    });

    if (req.body.isActive !== undefined) {
      temple.isActive =
        req.body.isActive === true || req.body.isActive === 'true';
    }

    if (req.file) {
      temple.backdrop = {
        data: fs.readFileSync(req.file.path),
        contentType: req.file.mimetype || 'image/jpeg'
      };
      temple.image = `/api/temples/${temple._id}/backdrop`;
    } else if (req.body.imageUrl?.trim()) {
      temple.image = req.body.imageUrl.trim();
    }

    const updatedTemple = await temple.save();

    res.json({
      success: true,
      message: 'Temple updated successfully',
      data: updatedTemple
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// @desc    Delete temple and its darshan services
// @route   DELETE /api/temples/:id
// @access  Private (Organizer owner / Admin)
export const deleteTemple = async (req, res, next) => {
  try {
    const temple = await verifyTempleAccess(req.params.id, req.user);
    await DarshanService.deleteMany({ temple: temple._id });
    await temple.deleteOne();

    res.json({
      success: true,
      message: 'Temple deleted successfully'
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
