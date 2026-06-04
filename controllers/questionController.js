const Question = require('../models/Question');
const Grade = require('../models/Grade');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all questions
// @route   GET /api/questions
// @access  Private/Admin
exports.getAllQuestions = asyncHandler(async (req, res, next) => {
  const { grade_id, topic_id, difficulty } = req.query;
  const questions = await Question.findAll({ grade_id, topic_id, difficulty });

  res.status(200).json({
    success: true,
    count: questions.length,
    data: questions
  });
});

// @desc    Get single question
// @route   GET /api/questions/:id
// @access  Private/Admin
exports.getQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new ErrorResponse('Question not found', 404));
  }

  res.status(200).json({
    success: true,
    data: question
  });
});

// @desc    Get questions by grade
// @route   GET /api/questions/grade/:grade
// @access  Public
exports.getQuestionsByGrade = asyncHandler(async (req, res, next) => {
  const grade = await Grade.findByLevel(req.params.grade);
  if (!grade) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  const { topic_id, difficulty, limit } = req.query;
  const questions = await Question.findByGrade(grade.id, { topic_id, difficulty, limit: limit ? parseInt(limit) : null });

  // Remove correct answers for public view
  const publicQuestions = questions.map(q => ({
    id: q.id,
    question_text: q.question_text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    topic_id: q.topic_id,
    topic_name: q.topic_name,
    difficulty_level: q.difficulty_level
  }));

  res.status(200).json({
    success: true,
    count: publicQuestions.length,
    data: publicQuestions
  });
});

// @desc    Create question
// @route   POST /api/questions
// @access  Private/Admin
exports.createQuestion = asyncHandler(async (req, res, next) => {
  const grade = await Grade.findByLevel(req.body.grade);
  if (!grade) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  const questionData = {
    ...req.body,
    grade_id: grade.id,
    created_by: req.user.id
  };

  const questionId = await Question.create(questionData);
  const question = await Question.findById(questionId);

  res.status(201).json({
    success: true,
    message: 'Question created successfully',
    data: question
  });
});

// @desc    Create multiple questions (bulk)
// @route   POST /api/questions/bulk
// @access  Private/Admin
exports.createQuestionsBulk = asyncHandler(async (req, res, next) => {
  const { questions, grade } = req.body;

  const gradeData = await Grade.findByLevel(grade);
  if (!gradeData) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  const createdIds = [];

  for (const q of questions) {
    const questionId = await Question.create({
      ...q,
      grade_id: gradeData.id,
      created_by: req.user.id
    });
    createdIds.push(questionId);
  }

  res.status(201).json({
    success: true,
    message: `${createdIds.length} questions created successfully`,
    data: { created_ids: createdIds }
  });
});

// @desc    Update question
// @route   PUT /api/questions/:id
// @access  Private/Admin
exports.updateQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);
  if (!question) {
    return next(new ErrorResponse('Question not found', 404));
  }

  const questionData = { ...req.body };
  
  if (req.body.grade) {
    const grade = await Grade.findByLevel(req.body.grade);
    if (!grade) {
      return next(new ErrorResponse('Invalid grade level', 400));
    }
    questionData.grade_id = grade.id;
  }

  const updatedQuestion = await Question.update(req.params.id, questionData);

  res.status(200).json({
    success: true,
    message: 'Question updated successfully',
    data: updatedQuestion
  });
});

// @desc    Delete question
// @route   DELETE /api/questions/:id
// @access  Private/Admin
exports.deleteQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id);
  if (!question) {
    return next(new ErrorResponse('Question not found', 404));
  }

  await Question.delete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Question deleted successfully',
    data: {}
  });
});
