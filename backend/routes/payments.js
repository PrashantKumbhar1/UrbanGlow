const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');

// @route   POST /api/payments/create-order
// @desc    Create a payment order (Razorpay mock)
router.post('/create-order', async (req, res) => {
  try {
    const { amount, type, referenceId, userId } = req.body;

    // In production, create Razorpay order here:
    // const razorpay = new Razorpay({ key_id, key_secret });
    // const order = await razorpay.orders.create({ amount: amount * 100, currency: 'INR' });

    const orderId = 'order_UG' + Date.now();

    const payment = await Payment.create({
      orderId,
      userId,
      type,
      referenceId,
      amount,
      gateway: 'razorpay',
      status: 'created',
    });

    res.status(201).json({
      success: true,
      data: {
        orderId: payment.orderId,
        amount: payment.amount,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/payments/verify
// @desc    Verify payment (Razorpay webhook/callback)
router.post('/verify', async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;

    // In production, verify signature:
    // const crypto = require('crypto');
    // const expectedSig = crypto.createHmac('sha256', secret)
    //   .update(orderId + '|' + paymentId).digest('hex');
    // if (expectedSig !== signature) return res.status(400)...

    const payment = await Payment.findOneAndUpdate(
      { orderId },
      {
        gatewayPaymentId: paymentId,
        gatewaySignature: signature,
        status: 'captured',
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: payment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;