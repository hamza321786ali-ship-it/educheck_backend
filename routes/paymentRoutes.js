const express = require('express');
const {
  createPaymentIntent,
  getMyPayments,
  getPayment,
  getAllPayments,
  handleWebhook
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Webhook endpoint (needs to be before other protected routes)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Protected routes
router.post('/create-intent', protect, createPaymentIntent);
router.get('/me', protect, getMyPayments);
router.get('/:id', protect, getPayment);
router.get('/', protect, authorize('admin'), getAllPayments);

module.exports = router;
