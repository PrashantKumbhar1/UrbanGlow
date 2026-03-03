const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    level: {
      type: String,
      enum: ['beginner', 'professional', 'masterclass'],
      required: true,
    },
    description: String,
    duration: { type: String, required: true }, // e.g., "3 Months"
    price: { type: Number, required: true },
    curriculum: [
      {
        module: String,
        topics: [String],
        duration: String,
      },
    ],
    trainers: [
      {
        name: String,
        role: String,
        experience: String,
        certifications: [String],
      },
    ],
    totalSeats: { type: Number, default: 15 },
    enrolledCount: { type: Number, default: 0 },
    batch: {
      startDate: Date,
      endDate: Date,
      schedule: String, // e.g., "Mon-Fri, 10AM-1PM"
    },
    features: [String],
    certificate: {
      type: { type: String },
      accreditation: String,
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Virtual for available seats
courseSchema.virtual('availableSeats').get(function () {
  return this.totalSeats - this.enrolledCount;
});

module.exports = mongoose.model('Course', courseSchema);