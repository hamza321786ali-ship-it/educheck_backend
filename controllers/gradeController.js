const Grade = require('../models/Grade');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all grades
// @route   GET /api/grades
// @access  Public
exports.getAllGrades = asyncHandler(async (req, res, next) => {
  const grades = await Grade.findAll();

  res.status(200).json({
    success: true,
    count: grades.length,
    data: grades
  });
});

// @desc    Get grade by ID
// @route   GET /api/grades/:id
// @access  Public
exports.getGrade = asyncHandler(async (req, res, next) => {
  const grade = await Grade.findById(req.params.id);

  if (!grade) {
    return next(new ErrorResponse('Grade not found', 404));
  }

  res.status(200).json({
    success: true,
    data: grade
  });
});

// @desc    Get grade by level with topics
// @route   GET /api/grades/level/:level
// @access  Public
exports.getGradeByLevel = asyncHandler(async (req, res, next) => {
  const grade = await Grade.getGradeWithTopics(req.params.level);

  if (!grade) {
    return next(new ErrorResponse('Grade not found', 404));
  }

  res.status(200).json({
    success: true,
    data: grade
  });
});

// @desc    Update grade
// @route   PUT /api/grades/:id
// @access  Private/Admin
exports.updateGrade = asyncHandler(async (req, res, next) => {
  const grade = await Grade.findById(req.params.id);
  if (!grade) {
    return next(new ErrorResponse('Grade not found', 404));
  }

  const updatedGrade = await Grade.update(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Grade updated successfully',
    data: updatedGrade
  });
});
