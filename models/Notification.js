const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientType: {
    type: String,
    enum: ['user', 'sarpanch'],
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  village: {
    type: String,
    default: ""
  },
  complaintRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    default: null
  },
  complaintId: {
    type: String,
    default: ""
  },
  type: {
    type: String,
    enum: ['status_change', 'reopened', 'new_urgent', 'feedback', 'duplicate_alert'],
    default: 'status_change'
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

notificationSchema.index({ recipientType: 1, userId: 1, createdAt: -1 });
notificationSchema.index({ recipientType: 1, village: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
