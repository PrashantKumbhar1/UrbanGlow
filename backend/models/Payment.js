const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: ['appointment', 'course', 'membership', 'product'],
      required: true,
    },
    referenceId: { type: mongoose.Schema.Types.ObjectId }, // appointment/course/membership ID
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    gateway: {
      type: String,
      enum: ['razorpay', 'stripe', 'cash', 'upi'],
      required: true,
    },
    gatewayPaymentId: String,
    gatewayOrderId: String,
    gatewaySignature: String,
    status: {
      type: String,
      enum: ['created', 'authorized', 'captured', 'refunded', 'failed'],
      default: 'created',
    },
    receipt: String,
    notes: mongoose.Schema.Types.Mixed,
    refund: {
      amount: Number,
      reason: String,
      refundedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);