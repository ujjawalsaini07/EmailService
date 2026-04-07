const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipientEmail: { type: String, required: true },
  subject: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['QUEUED', 'SENT', 'READ', 'CLICKED', 'FAILED'], 
    default: 'QUEUED' 
  },
  retryCount: { type: Number, default: 0 },
  failureLog: { type: String },
  sentAt: { type: Date },
  openedAt: { type: Date },
  clickedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Email', emailSchema);
