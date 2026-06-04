const Assessment = require('../models/Assessment');
const Question = require('../models/Question');
const Report = require('../models/Report');
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Start new assessment
// @route   POST /api/assessments/start
// @access  Private
exports.startAssessment = asyncHandler(async (req, res, next) => {
  let student = await Student.findByUserId(req.user.id);

  if (!student && req.body.grade) {
    const studentId = await Student.create({
      user_id: req.user.id,
      grade: req.body.grade,
      age: req.body.age
    });
    student = await Student.findById(studentId);
  }

  if (!student) {
    return next(new ErrorResponse('Student profile not found. Please provide grade information.', 400));
  }

  const grade = await Grade.findByLevel(student.grade);
  if (!grade) {
    return next(new ErrorResponse('Invalid grade level', 400));
  }

  // Get random questions
  const questionCount = req.body.question_count || 5;
  const questions = await Question.getRandomQuestions(grade.id, req.body.topic_ids, questionCount);

  if (questions.length === 0) {
    return next(new ErrorResponse('No questions available for this grade', 404));
  }

  // Create assessment
  const assessmentId = await Assessment.create({
    student_id: student.id,
    grade_id: grade.id,
    total_questions: questions.length
  });

  // Remove correct answers from response
  const questionsForStudent = questions.map(q => ({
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

  res.status(201).json({
    success: true,
    message: 'Assessment started successfully',
    data: {
      assessment_id: assessmentId,
      questions: questionsForStudent
    }
  });
});

// @desc    Submit assessment answer
// @route   POST /api/assessments/:id/answer
// @access  Private
exports.submitAnswer = asyncHandler(async (req, res, next) => {
  const { assessment_id } = req.params;
  const { question_id, answer, time_taken } = req.body;

  // Get assessment
  const assessment = await Assessment.findById(assessment_id);
  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Verify ownership
  const student = await Student.findByUserId(req.user.id);
  if (!student || assessment.student_id !== student.id) {
    return next(new ErrorResponse('Not authorized for this assessment', 403));
  }

  if (assessment.status === 'completed') {
    return next(new ErrorResponse('Assessment already completed', 400));
  }

  // Get question to check correct answer
  const question = await Question.findById(question_id);
  if (!question) {
    return next(new ErrorResponse('Question not found', 404));
  }

  // Check if answer is correct
  const is_correct = answer === question.correct_option;

  // Save answer
  await Assessment.addAnswer({
    assessment_id,
    question_id,
    student_answer: answer,
    is_correct,
    time_taken
  });

  res.status(200).json({
    success: true,
    data: {
      is_correct
    }
  });
});

// @desc    Complete assessment
// @route   POST /api/assessments/:id/complete
// @access  Private
exports.completeAssessment = asyncHandler(async (req, res, next) => {
  const { assessment_id } = req.params;

  const assessment = await Assessment.findById(assessment_id);
  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  const student = await Student.findByUserId(req.user.id);
  if (!student || assessment.student_id !== student.id) {
    return next(new ErrorResponse('Not authorized for this assessment', 403));
  }

  // Get all answers
  const answers = await Assessment.getAnswers(assessment_id);

  // Calculate results
  const correctCount = answers.filter(a => a.is_correct).length;
  const percentage = Math.round((correctCount / answers.length) * 100);

  // Update assessment
  await Assessment.update(assessment_id, {
    correct_answers: correctCount,
    score_percentage: percentage,
    status: 'completed',
    completed_at: new Date()
  });

  // Generate report
  const analysis = Report.analyzeResults(answers);
  const reportId = await Report.create({
    assessment_id,
    student_id: student.id,
    ...analysis
  });

  const report = await Report.findById(reportId);

  res.status(200).json({
    success: true,
    message: 'Assessment completed successfully',
    data: {
      assessment: {
        correct_answers: correctCount,
        total_questions: answers.length,
        score_percentage: percentage
      },
      report
    }
  });
});

// @desc    Get assessment by ID
// @route   GET /api/assessments/:id
// @access  Private
exports.getAssessment = asyncHandler(async (req, res, next) => {
  const assessment = await Assessment.findById(req.params.id);
  if (!assessment) {
    return next(new ErrorResponse('Assessment not found', 404));
  }

  // Check authorization
  const student = await Student.findByUserId(req.user.id);
  if (req.user.role !== 'admin' && (!student || assessment.student_id !== student.id)) {
    return next(new ErrorResponse('Not authorized to access this assessment', 403));
  }

  res.status(200).json({
    success: true,
    data: assessment
  });
});

// @desc    Get student's assessments
// @route   GET /api/assessments/me
// @access  Private
exports.getMyAssessments = asyncHandler(async (req, res, next) => {
  const student = await Student.findByUserId(req.user.id);
  if (!student) {
    return next(new ErrorResponse('Student profile not found', 404));
  }

  const assessments = await Assessment.findByStudentId(student.id);

  res.status(200).json({
    success: true,
    count: assessments.length,
    data: assessments
  });
});

// @desc    Get all assessments (admin)
// @route   GET /api/assessments
// @access  Private/Admin
exports.getAllAssessments = asyncHandler(async (req, res, next) => {
  const { student_id, grade_id, status } = req.query;
  const assessments = await Assessment.findAll({ student_id, grade_id, status });

  res.status(200).json({
    success: true,
    count: assessments.length,
    data: assessments
  });
});
