const User = require('../models/User');
const Student = require('../models/Student');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken, setTokenCookie, clearTokenCookie } = require('../utils/jwt');

// @desc    Register user & student
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { first_name, last_name, email, password, grade, age } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    return next(new ErrorResponse('User already exists with this email', 400));
  }

  // Create user
  const userId = await User.create({
    first_name,
    last_name,
    email,
    password,
    role: 'student'
  });

  // Create student profile if grade is provided
  let student = null;
  if (grade) {
    const studentId = await Student.create({
      user_id: userId,
      grade,
      age
    });
    student = await Student.findById(studentId);
  }

  // Get user data
  const user = await User.findById(userId);

  // Generate token
  const token = generateToken(userId, 'student');
  setTokenCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user,
      student,
      token
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user
  const user = await User.findByEmail(email);
  if (!user) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check password
  const isMatch = await User.comparePassword(password, user.password);
  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if user is active
  if (user.status !== 'active') {
    return next(new ErrorResponse('Account is not active', 403));
  }

  // Get student profile if student
  let student = null;
  if (user.role === 'student') {
    student = await Student.findByUserId(user.id);
  }

  // Generate token
  const token = generateToken(user.id, user.role);
  setTokenCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      student,
      token
    }
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: {}
  });
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  // Get student profile if student
  let student = null;
  if (user.role === 'student') {
    student = await Student.findByUserId(user.id);
  }

  res.status(200).json({
    success: true,
    data: {
      user,
      student
    }
  });
});

// @desc    Update user password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const { current_password, new_password } = req.body;

  const user = await User.findByEmail(req.user.email);

  // Check current password
  const isMatch = await User.comparePassword(current_password, user.password);
  if (!isMatch) {
    return next(new ErrorResponse('Current password is incorrect', 401));
  }

  // Update password
  await User.update(user.id, { password: new_password });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
    data: {}
  });
});
