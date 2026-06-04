const Student = require('../models/Student');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all students
// @route   GET /api/students
// @access  Private/Admin
exports.getAllStudents = asyncHandler(async (req, res, next) => {
  const { grade } = req.query;
  const students = await Student.findAll({ grade });

  res.status(200).json({
    success: true,
    count: students.length,
    data: students
  });
});

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private/Admin or Self
exports.getStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id);

  if (!student) {
    return next(new ErrorResponse('Student not found', 404));
  }

  // Check if user is admin or the student themselves
  if (req.user.role !== 'admin' && student.user_id !== req.user.id) {
    return next(new ErrorResponse('Not authorized to access this student', 403));
  }

  res.status(200).json({
    success: true,
    data: student
  });
});

// @desc    Create student profile
// @route   POST /api/students
// @access  Private
exports.createStudent = asyncHandler(async (req, res, next) => {
  // Check if student profile already exists for this user
  const existing = await Student.findByUserId(req.user.id);
  if (existing) {
    return next(new ErrorResponse('Student profile already exists', 400));
  }

  const studentData = {
    user_id: req.user.id,
    ...req.body
  };

  const studentId = await Student.create(studentData);
  const student = await Student.findById(studentId);

  res.status(201).json({
    success: true,
    data: student
  });
});

// @desc    Update student profile
// @route   PUT /api/students/:id
// @access  Private/Admin or Self
exports.updateStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id);

  if (!student) {
    return next(new ErrorResponse('Student not found', 404));
  }

  // Check if user is admin or the student themselves
  if (req.user.role !== 'admin' && student.user_id !== req.user.id) {
    return next(new ErrorResponse('Not authorized to update this student', 403));
  }

  const updatedStudent = await Student.update(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Student profile updated successfully',
    data: updatedStudent
  });
});

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private/Admin
exports.deleteStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id);

  if (!student) {
    return next(new ErrorResponse('Student not found', 404));
  }

  // Delete student and associated user
  await Student.delete(req.params.id);
  await User.delete(student.user_id);

  res.status(200).json({
    success: true,
    message: 'Student deleted successfully',
    data: {}
  });
});
