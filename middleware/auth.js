const { verifyToken } = require('../utils/jwt');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');
const { pool } = require('../config/database');

// Protect routes - user must be logged in
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } 
  // Check cookie
  else if (req.cookies?.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  // Verify token
  const decoded = verifyToken(token);
  if (!decoded) {
    return next(new ErrorResponse('Invalid token', 401));
  }

  // Get user from database
  const [users] = await pool.execute(
    'SELECT id, first_name, last_name, email, role, status FROM users WHERE id = ?',
    [decoded.id]
  );

  if (users.length === 0) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (users[0].status !== 'active') {
    return next(new ErrorResponse('Account is not active', 403));
  }

  req.user = users[0];
  next();
});

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};
