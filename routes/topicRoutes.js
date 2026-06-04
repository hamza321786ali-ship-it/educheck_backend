const express = require('express');
const {
  getAllTopics,
  getTopic,
  getTopicsByGrade,
  createTopic,
  updateTopic,
  deleteTopic,
  assignToGrade
} = require('../controllers/topicController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllTopics);
router.get('/grade/:grade', getTopicsByGrade);
router.get('/:id', getTopic);

// Admin routes
router.post('/', protect, authorize('admin'), createTopic);
router.put('/:id', protect, authorize('admin'), updateTopic);
router.delete('/:id', protect, authorize('admin'), deleteTopic);
router.post('/:id/assign/:grade', protect, authorize('admin'), assignToGrade);

module.exports = router;
