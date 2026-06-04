const Payment = require('../models/Payment');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
// @access  Private
exports.createPaymentIntent = asyncHandler(async (req, res, next) => {
  const { amount, currency, description, plan_name } = req.body;

  if (!amount) {
    return next(new ErrorResponse('Amount is required', 400));
  }

  const paymentData = await Payment.createPaymentIntent(amount, currency, {
    user_id: req.user.id,
    plan_name
  });

  // Create payment record
  const paymentId = await Payment.create({
    user_id: req.user.id,
    stripe_payment_id: paymentData.paymentIntentId,
    amount,
    currency: currency || 'usd',
    status: 'pending',
    description
  });

  res.status(200).json({
    success: true,
    data: {
      client_secret: paymentData.clientSecret,
      payment_id: paymentId
    }
  });
});

// @desc    Get my payment history
// @route   GET /api/payments/me
// @access  Private
exports.getMyPayments = asyncHandler(async (req, res, next) => {
  const payments = await Payment.findByUserId(req.user.id);

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments
  });
});

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
exports.getPayment = asyncHandler(async (req, res, next) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    return next(new ErrorResponse('Payment not found', 404));
  }

  if (req.user.role !== 'admin' && payment.user_id !== req.user.id) {
    return next(new ErrorResponse('Not authorized to access this payment', 403));
  }

  res.status(200).json({
    success: true,
    data: payment
  });
});

// @desc    Get all payments (admin)
// @route   GET /api/payments
// @access  Private/Admin
exports.getAllPayments = asyncHandler(async (req, res, next) => {
  const { status } = req.query;
  const payments = await Payment.findAll({ status });

  res.status(200).json({
    success: true,
    count: payments.length,
    data: payments
  });
});

// @desc    Stripe webhook endpoint
// @route   POST /api/payments/webhook
// @access  Public
exports.handleWebhook = asyncHandler(async (req, res, next) => {
  const signature = req.headers['stripe-signature'];
  const payload = req.body;

  try {
    await Payment.handleWebhook(signature, payload);
    res.json({ received: true });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});
