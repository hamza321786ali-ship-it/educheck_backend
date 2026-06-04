const Topic = require('../models/Topic');
const Grade = require('../models/Grade');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all topics
// @route   GET /api/topics
// @access  Public
exports.getAllTopics = asyncHandler(async (req, res, next) => {
  const { subject } = req.query;
  const topics = await Topic.findAll({ subject });

  res.status(200).json({
    success: true,
    count: topics.length,
    data: topics
  });
});

// @desc    Get topic by ID
// @route   GET /api/topics/:id
// @access  Public
exports.getTopic = asyncHandler(async (req, res, next) => {
  const topic = await Topic.findById(req.params.id);

  if (!topic) {
    return next(new ErrorResponse('Topic not found', 404));
  }

  res.status(200).json({
    success: true,
    data: topic
  });
});

// @desc    Get topics by grade
// @route   GET /api/topics/grade/:grade
// @access  Public
exports.getTopicsByGrade = asyncHandler(async (req, res, next) => {
  const grade = await Grade.findByLevel(req.params.grade);
  if (!grade) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  const topics = await Topic.findByGrade(grade.id);

  res.status(200).json({
    success: true,
    count: topics.length,
    data: topics
  });
});

// @desc    Create topic
// @route   POST /api/topics
// @access  Private/Admin
exports.createTopic = asyncHandler(async (req, res, next) => {
  const topicId = await Topic.create(req.body);
  const topic = await Topic.findById(topicId);

  res.status(201).json({
    success: true,
    message: 'Topic created successfully',
    data: topic
  });
});

// @desc    Update topic
// @route   PUT /api/topics/:id
// @access  Private/Admin
exports.updateTopic = asyncHandler(async (req, res, next) => {
  const topic = await Topic.findById(req.params.id);
  if (!topic) {
    return next(new ErrorResponse('Topic not found', 404));
  }

  const updatedTopic = await Topic.update(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Topic updated successfully',
    data: updatedTopic
  });
});

// @desc    Delete topic
// @route   DELETE /api/topics/:id
// @access  Private/Admin
exports.deleteTopic = asyncHandler(async (req, res, next) => {
  const topic = await Topic.findById(req.params.id);
  if (!topic) {
    return next(new ErrorResponse('Topic not found', 404));
  }

  await Topic.delete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Topic deleted successfully',
    data: {}
  });
});

// @desc    Assign topic to grade
// @route   POST /api/topics/:id/assign/:grade
// @access  Private/Admin
exports.assignToGrade = asyncHandler(async (req, res, next) => {
  const topic = await Topic.findById(req.params.id);
  if (!topic) {
    return next(new ErrorResponse('Topic not found', 404));
  }

  const grade = await Grade.findByLevel(req.params.grade);
  if (!grade) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  await Topic.assignToGrade(topic.id, grade.id);

  res.status(200).json({
    success: true,
    message: 'Topic assigned to grade successfully',
    data: {}
  });
});
