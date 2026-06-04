const express = require('express');
const {
  getAllReports,
  getReport,
  getReportByAssessment,
  getMyReports,
  getStudentReports,
  exportReport
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, getMyReports);
router.get('/assessment/:assessmentId', protect, getReportByAssessment);
router.get('/student/:studentId', protect, authorize('admin'), getStudentReports);
router.get('/:id/export', protect, exportReport);
router.get('/:id', protect, getReport);
router.get('/', protect, authorize('admin'), getAllReports);

module.exports = router;
