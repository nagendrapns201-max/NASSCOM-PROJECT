import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const formatUserResponse = (user, includeToken = false) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    organizationName: user.organizationName,
    isActive: user.isActive,
    createdAt: user.createdAt
  };

  if (includeToken) {
    payload.token = generateToken(user._id, user.role);
  }

  return payload;
};

// @desc    Register a new devotee or temple organizer
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { name, email, password, role, phone, address, organizationName } = req.body;

  try {
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const requestedRole = role ? role.toLowerCase() : 'devotee';
    if (!['devotee', 'organizer'].includes(requestedRole)) {
      res.status(400);
      throw new Error('Public registration is allowed only for devotee or organizer roles');
    }

    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: requestedRole,
      phone: phone || '',
      address: address || '',
      organizationName: requestedRole === 'organizer' ? organizationName || '' : ''
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: formatUserResponse(user, true)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Your account has been deactivated. Contact the administrator.');
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: formatUserResponse(user, true)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, phone, address, organizationName, currentPassword, newPassword } = req.body;

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (organizationName !== undefined && user.role === 'organizer') {
      user.organizationName = organizationName;
    }

    if (newPassword) {
      if (!currentPassword || !(await user.comparePassword(currentPassword))) {
        res.status(400);
        throw new Error('Current password is incorrect');
      }
      if (newPassword.length < 6) {
        res.status(400);
        throw new Error('New password must be at least 6 characters');
      }
      user.password = newPassword;
    }

    const updated = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: formatUserResponse(updated, false)
    });
  } catch (error) {
    next(error);
  }
};
