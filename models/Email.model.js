const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: true,
    },
    to: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    html: String,
    status: {
      type: String,
      enum: ['sent', 'failed'],
      required: true,
    },
    error: {
      type: String,
      default: null,
    },
    retries: {
      type: Number,
      default: 0,
    },
    sentAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Email', emailSchema);
