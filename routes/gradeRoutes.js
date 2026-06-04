const express = require('express');
const {
  getAllGrades,
  getGrade,
  getGradeByLevel,
  updateGrade
} = require('../controllers/gradeController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllGrades);
router.get('/level/:level', getGradeByLevel);
router.get('/:id', getGrade);
router.put('/:id', protect, authorize('admin'), updateGrade);

module.exports = router;
