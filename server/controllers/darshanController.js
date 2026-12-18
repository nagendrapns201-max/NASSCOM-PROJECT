import DarshanService from '../models/DarshanService.js';
import Temple from '../models/Temple.js';

const verifyTempleOwner = async (templeId, user) => {
  const temple = await Temple.findById(templeId);
  if (!temple) {
    const err = new Error('Temple not found');
    err.statusCode = 404;
    throw err;
  }
  if (temple.organizer.toString() !== user._id.toString() && user.role !== 'admin') {
    const err = new Error('Not authorized to manage darshan services for this temple');
    err.statusCode = 403;
    throw err;
  }
  return temple;
};

// @desc    Get darshan services for a temple
// @route   GET /api/darshans/temple/:templeId
// @access  Public
export const getDarshansByTemple = async (req, res, next) => {
  try {
    const query = { temple: req.params.templeId };
    if (req.query.includeInactive !== 'true') {
      query.isActive = true;
    }
    const darshans = await DarshanService.find(query).sort({ price: 1, createdAt: 1 });

    res.json({
      success: true,
      data: darshans
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a darshan service for a temple
// @route   POST /api/darshans
// @access  Private (Organizer owner / Admin)
export const createDarshanService = async (req, res, next) => {
  try {
    const {
      temple,
      category,
      title,
      description,
      price,
      slotTiming,
      capacityPerDay
    } = req.body;

    if (!temple) {
      res.status(400);
      throw new Error('Temple ID is required');
    }

    await verifyTempleOwner(temple, req.user);

    const darshan = await DarshanService.create({
      temple,
      category,
      title,
      description,
      price: Number(price),
      slotTiming,
      capacityPerDay: Number(capacityPerDay) || 100
    });

    res.status(201).json({
      success: true,
      message: 'Darshan service created successfully',
      data: darshan
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// @desc    Update a darshan service
// @route   PUT /api/darshans/:id
// @access  Private (Organizer owner / Admin)
export const updateDarshanService = async (req, res, next) => {
  try {
    const darshan = await DarshanService.findById(req.params.id);
    if (!darshan) {
      res.status(404);
      throw new Error('Darshan service not found');
    }

    await verifyTempleOwner(darshan.temple, req.user);

    const { category, title, description, price, slotTiming, capacityPerDay, isActive } = req.body;

    if (category !== undefined) darshan.category = category;
    if (title !== undefined) darshan.title = title;
    if (description !== undefined) darshan.description = description;
    if (price !== undefined) darshan.price = Number(price);
    if (slotTiming !== undefined) darshan.slotTiming = slotTiming;
    if (capacityPerDay !== undefined) darshan.capacityPerDay = Number(capacityPerDay);
    if (isActive !== undefined) darshan.isActive = Boolean(isActive);

    const updated = await darshan.save();

    res.json({
      success: true,
      message: 'Darshan service updated successfully',
      data: updated
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// @desc    Delete a darshan service
// @route   DELETE /api/darshans/:id
// @access  Private (Organizer owner / Admin)
export const deleteDarshanService = async (req, res, next) => {
  try {
    const darshan = await DarshanService.findById(req.params.id);
    if (!darshan) {
      res.status(404);
      throw new Error('Darshan service not found');
    }

    await verifyTempleOwner(darshan.temple, req.user);
    await darshan.deleteOne();

    res.json({
      success: true,
      message: 'Darshan service deleted successfully'
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
