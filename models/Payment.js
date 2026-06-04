const { pool } = require('../config/database');
const Stripe = require('stripe');
require('dotenv').config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

class Payment {
  // Create payment intent
  static async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: {
          enabled: true
        }
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      };
    } catch (error) {
      console.error('Stripe Payment Intent Error:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  // Create payment record
  static async create(paymentData) {
    const { user_id, stripe_payment_id, amount, currency, status, description } = paymentData;
    
    const [result] = await pool.execute(
      `INSERT INTO payments (user_id, stripe_payment_id, amount, currency, status, description) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, stripe_payment_id || null, amount, currency || 'usd', status || 'pending', description || null]
    );
    
    return result.insertId;
  }

  // Find payment by ID
  static async findById(id) {
    const [payments] = await pool.execute(
      'SELECT * FROM payments WHERE id = ?',
      [id]
    );
    return payments[0] || null;
  }

  // Find payment by Stripe payment ID
  static async findByStripeId(stripe_payment_id) {
    const [payments] = await pool.execute(
      'SELECT * FROM payments WHERE stripe_payment_id = ?',
      [stripe_payment_id]
    );
    return payments[0] || null;
  }

  // Get payments by user ID
  static async findByUserId(user_id) {
    const [payments] = await pool.execute(
      `SELECT p.*, u.first_name, u.last_name, u.email 
       FROM payments p 
       JOIN users u ON p.user_id = u.id 
       WHERE p.user_id = ? 
       ORDER BY p.payment_date DESC`,
      [user_id]
    );
    return payments;
  }

  // Get all payments (admin)
  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, u.first_name, u.last_name, u.email 
      FROM payments p 
      JOIN users u ON p.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (filters.status) {
      query += ' AND p.status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY p.payment_date DESC';

    const [payments] = await pool.execute(query, params);
    return payments;
  }

  // Update payment status
  static async updateStatus(id, status) {
    await pool.execute(
      'UPDATE payments SET status = ? WHERE id = ?',
      [status, id]
    );
    return this.findById(id);
  }

  // Process webhook from Stripe
  static async handleWebhook(signature, payload) {
    try {
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );

      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSucceeded(event.data.object);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailed(event.data.object);
          break;
        case 'payment_intent.canceled':
          await this.handlePaymentCanceled(event.data.object);
          break;
      }

      return { success: true };
    } catch (error) {
      console.error('Webhook Error:', error);
      throw error;
    }
  }

  // Handle successful payment
  static async handlePaymentSucceeded(paymentIntent) {
    const payment = await this.findByStripeId(paymentIntent.id);
    if (payment) {
      await this.updateStatus(payment.id, 'completed');
    }
  }

  // Handle failed payment
  static async handlePaymentFailed(paymentIntent) {
    const payment = await this.findByStripeId(paymentIntent.id);
    if (payment) {
      await this.updateStatus(payment.id, 'failed');
    }
  }

  // Handle canceled payment
  static async handlePaymentCanceled(paymentIntent) {
    const payment = await this.findByStripeId(paymentIntent.id);
    if (payment) {
      await this.updateStatus(payment.id, 'refunded');
    }
  }
}

module.exports = Payment;
