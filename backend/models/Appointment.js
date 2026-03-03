const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
    },
    client: {
      name: { type: String, required: true },
      email: String,
      phone: { type: String, required: true },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    service: {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      duration: Number, // in minutes
    },
    stylist: {
      name: { type: String, required: true },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    schedule: {
      date: { type: Date, required: true },
      time: { type: String, required: true },
      endTime: String,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    payment: {
      status: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending',
      },
      method: String,
      transactionId: String,
      amount: Number,
      paidAt: Date,
    },
    notes: String,
    rating: {
      score: { type: Number, min: 1, max: 5 },
      review: String,
      createdAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Generate booking ID before saving
appointmentSchema.pre('save', function (next) {
  if (!this.bookingId) {
    this.bookingId = 'UG-' + Math.floor(10000 + Math.random() * 90000);
  }
  next();
});

// Index for efficient queries
appointmentSchema.index({ 'schedule.date': 1, 'stylist.name': 1 });
appointmentSchema.index({ 'client.phone': 1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);