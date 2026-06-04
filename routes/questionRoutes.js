const express = require('express');
const {
  getAllQuestions,
  getQuestion,
  getQuestionsByGrade,
  createQuestion,
  createQuestionsBulk,
  updateQuestion,
  deleteQuestion
} = require('../controllers/questionController');
const { protect, authorize } = require('../middleware/auth');
const { questionValidation, checkValidation } = require('../middleware/validate');

const router = express.Router();

router.get('/grade/:grade', getQuestionsByGrade);

router.route('/')
  .get(protect, authorize('admin'), getAllQuestions)
  .post(protect, authorize('admin'), questionValidation, checkValidation, createQuestion);

router.post('/bulk', protect, authorize('admin'), createQuestionsBulk);

router.route('/:id')
  .get(protect, authorize('admin'), getQuestion)
  .put(protect, authorize('admin'), updateQuestion)
  .delete(protect, authorize('admin'), deleteQuestion);

module.exports = router;
