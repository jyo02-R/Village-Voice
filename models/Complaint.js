const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: "" },
  changedBy: { type: String, default: "System" },
  changedAt: { type: Date, default: Date.now }
}, { _id: false });

const feedbackSchema = new mongoose.Schema({
  rating: { type: Number, min: 1, max: 5 },
  actuallySolved: { type: Boolean },
  comment: { type: String, default: "", trim: true },
  submittedAt: { type: Date }
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  mandal: { type: String, required: true },
  village: { type: String, required: true },
  category: { type: String, required: true },
  language: { type: String, required: true },
  description: { type: String, default: "", trim: true },
  image: { type: String, default: "" },
  audio: { type: String, default: "" },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Completed'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  statusRemark: { type: String, default: "", trim: true },
  statusHistory: { type: [statusHistorySchema], default: [] },
  reopenCount: { type: Number, default: 0 },
  reopenReason: { type: String, default: "", trim: true },
  reopenedAt: { type: Date, default: null },
  feedback: { type: feedbackSchema, default: null },
  isPotentialDuplicate: { type: Boolean, default: false },
  duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', default: null },
  duplicateGroupId: { type: String, default: "" },
  duplicateReason: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);