const mongoose = require('mongoose');

// BASIC complexity — single collection, no relationships
// Category is embedded as a plain string (no reference to separate collection)
const subscriptionSchema = new mongoose.Schema(
  {
    // Reference to User (auth only — not a data relationship)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Subscription name is required'],
      trim: true,
      maxlength: [100, 'Name too long'],
    },
    cost: {
      type: Number,
      required: [true, 'Cost is required'],
      min: [0, 'Cost cannot be negative'],
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'yearly', 'weekly'],
      default: 'monthly',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      maxlength: [200, 'Notes too long'],
      default: '',
    },
    // Category embedded directly as a string — Basic complexity (1 collection)
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Entertainment',
        'Music',
        'Software & SaaS',
        'Fitness & Health',
        'News & Education',
        'Cloud Storage',
        'Gaming',
        'Utilities',
        'Shopping',
        'Other',
      ],
      default: 'Other',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
