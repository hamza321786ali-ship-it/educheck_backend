const express = require('express');
const {
  startAssessment,
  submitAnswer,
  completeAssessment,
  getAssessment,
  getMyAssessments,
  getAllAssessments
} = require('../controllers/assessmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, getMyAssessments);
router.post('/start', protect, startAssessment);
router.post('/:assessment_id/answer', protect, submitAnswer);
router.post('/:assessment_id/complete', protect, completeAssessment);
router.get('/:id', protect, getAssessment);
router.get('/', protect, authorize('admin'), getAllAssessments);

module.exports = router;
