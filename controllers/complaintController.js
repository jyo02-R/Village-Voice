const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const {
  normalizeStatus,
  normalizePriority,
  evaluatePriority,
  findPotentialDuplicates,
  createNotification
} = require("../utils/complaintHelpers");

// ===========================
// Submit Complaint (text optional when audio is present)
// ===========================
exports.addComplaint = async (req, res) => {
  try {
    const {
      complaintId,
      userId,
      name,
      mandal,
      village,
      category,
      language,
      description = "",
      priority
    } = req.body;

    const cleanDescription = String(description || "").trim();
    const audioFilename = req.files?.audio ? req.files.audio[0].filename : "";
    const imageFilename = req.files?.image ? req.files.image[0].filename : "";

    if (!cleanDescription && !audioFilename) {
      return res.status(400).json({
        success: false,
        message: "Please enter a complaint description or record a voice complaint."
      });
    }

    const { priority: resolvedPriority, autoEscalated } = evaluatePriority(priority, cleanDescription);

    // Check for duplicate reports in the same village and category
    const matches = await findPotentialDuplicates({
      village,
      category,
      description: cleanDescription
    });

    const topMatch = matches[0] || null;
    const isPotentialDuplicate = Boolean(topMatch);
    const duplicateGroupId = topMatch ? (topMatch.duplicateGroupId || topMatch.complaintId) : "";

    const generatedId = complaintId || `VV${Date.now()}`;

    const complaint = await Complaint.create({
      complaintId: generatedId,
      userId,
      name,
      mandal,
      village,
      category,
      language: language || "English",
      description: cleanDescription,
      image: imageFilename,
      audio: audioFilename,
      status: "Pending",
      priority: resolvedPriority,
      statusHistory: [
        {
          status: "Pending",
          note: autoEscalated
            ? "Complaint submitted (priority auto-elevated due to urgent keywords)"
            : "Complaint submitted",
          changedBy: name || "Villager",
          changedAt: new Date()
        }
      ],
      isPotentialDuplicate,
      duplicateOf: topMatch ? topMatch._id : null,
      duplicateGroupId,
      duplicateReason: topMatch ? topMatch.reason : ""
    });

    // Notify Sarpanch for Urgent/High complaints or repeated reports
    if (resolvedPriority === "Urgent" || resolvedPriority === "High") {
      await createNotification({
        recipientType: "sarpanch",
        village,
        complaintRef: complaint._id,
        complaintId: complaint.complaintId,
        type: "new_urgent",
        title: `${resolvedPriority} Priority Complaint`,
        message: `${complaint.complaintId} (${category}) reported by ${name} needs priority attention.`
      });
    } else if (isPotentialDuplicate) {
      await createNotification({
        recipientType: "sarpanch",
        village,
        complaintRef: complaint._id,
        complaintId: complaint.complaintId,
        type: "duplicate_alert",
        title: "Repeated Issue Reported",
        message: `${complaint.complaintId} (${category}) appears related to ${topMatch.complaintId} in ${village}.`
      });
    }

    res.status(201).json({
      success: true,
      message: "Complaint Submitted Successfully",
      complaint,
      autoEscalated,
      isPotentialDuplicate,
      similarComplaints: matches
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ===========================
// Pre-submit Duplicate Check
// ===========================
exports.checkDuplicateComplaint = async (req, res) => {
  try {
    const { village, category, description } = req.body;
    if (!village || !category) {
      return res.json({ success: true, matches: [] });
    }
    const matches = await findPotentialDuplicates({ village, category, description });
    res.json({ success: true, matches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===========================
// Public Village Statistics
// ===========================
exports.getPublicStats = async (req, res) => {
  try {
    const { mandal, village } = req.query;
    const filter = {};
    if (mandal) filter.mandal = mandal;
    if (village) filter.village = village;

    const complaints = await Complaint.find(filter)
      .select("mandal village category status priority feedback isPotentialDuplicate reopenCount createdAt updatedAt")
      .lean();

    let total = 0;
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    let urgentOpen = 0;
    let ratingSum = 0;
    let ratingCount = 0;
    let solvedConfirmed = 0;

    const villageMap = new Map();
    const categoryMap = new Map();

    for (const c of complaints) {
      const status = normalizeStatus(c.status);
      total++;
      if (status === "Pending") pending++;
      else if (status === "In Progress") inProgress++;
      else if (status === "Resolved") resolved++;

      if (status !== "Resolved" && (c.priority === "Urgent" || c.priority === "High")) {
        urgentOpen++;
      }

      if (c.feedback && typeof c.feedback.rating === "number") {
        ratingSum += c.feedback.rating;
        ratingCount++;
        if (c.feedback.actuallySolved) solvedConfirmed++;
      }

      const vKey = `${c.mandal || "Unknown"}::${c.village || "Unknown"}`;
      if (!villageMap.has(vKey)) {
        villageMap.set(vKey, {
          mandal: c.mandal || "Unknown",
          village: c.village || "Unknown",
          total: 0,
          pending: 0,
          inProgress: 0,
          resolved: 0,
          resolutionRate: 0
        });
      }
      const vStats = villageMap.get(vKey);
      vStats.total++;
      if (status === "Pending") vStats.pending++;
      else if (status === "In Progress") vStats.inProgress++;
      else if (status === "Resolved") vStats.resolved++;

      const cat = c.category || "Other";
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }

    const byVillage = Array.from(villageMap.values()).map((v) => ({
      ...v,
      resolutionRate: v.total > 0 ? Math.round((v.resolved / v.total) * 100) : 0
    })).sort((a, b) => b.total - a.total);

    const byCategory = Array.from(categoryMap.entries())
      .map(([categoryName, count]) => ({ category: categoryName, count }))
      .sort((a, b) => b.count - a.count);

    res.json({
      success: true,
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        urgentOpen,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
        avgRating: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : null,
        ratingCount,
        solvedConfirmed
      },
      byVillage,
      byCategory
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===========================
// Get My Complaints
// ===========================
exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 }).lean();

    const normalized = complaints.map((c) => ({
      ...c,
      status: normalizeStatus(c.status),
      priority: normalizePriority(c.priority)
    }));

    res.json(normalized);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ===========================
// Reopen Resolved Complaint
// ===========================
exports.reopenComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to reopen this complaint" });
    }

    const currentStatus = normalizeStatus(complaint.status);
    if (currentStatus !== "Resolved") {
      return res.status(400).json({
        success: false,
        message: "Only resolved complaints can be reopened"
      });
    }

    const reason = String(req.body.reason || "").trim() || "Problem is still unresolved";

    complaint.status = "Pending";
    complaint.reopenCount = (complaint.reopenCount || 0) + 1;
    complaint.reopenReason = reason;
    complaint.reopenedAt = new Date();
    // Escalate priority to at least High when reopened
    if (complaint.priority === "Low" || complaint.priority === "Medium") {
      complaint.priority = "High";
    }
    complaint.statusHistory.push({
      status: "Pending",
      note: `Reopened by villager: ${reason}`,
      changedBy: req.user.name || "Villager",
      changedAt: new Date()
    });

    await complaint.save();

    await createNotification({
      recipientType: "sarpanch",
      village: complaint.village,
      complaintRef: complaint._id,
      complaintId: complaint.complaintId,
      type: "reopened",
      title: "Complaint Reopened by Villager",
      message: `${complaint.complaintId} (${complaint.category}) was reopened: "${reason}"`
    });

    res.json({
      success: true,
      message: "Complaint reopened successfully",
      complaint: {
        ...complaint.toObject(),
        status: normalizeStatus(complaint.status)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===========================
// Submit Villager Feedback
// ===========================
exports.submitFeedback = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to rate this complaint" });
    }

    if (normalizeStatus(complaint.status) !== "Resolved") {
      return res.status(400).json({
        success: false,
        message: "Feedback can only be submitted after the complaint is resolved"
      });
    }

    const rating = Number(req.body.rating);
    const actuallySolved = req.body.actuallySolved === true || req.body.actuallySolved === "true";
    const comment = String(req.body.comment || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    complaint.feedback = {
      rating,
      actuallySolved,
      comment,
      submittedAt: new Date()
    };

    await complaint.save();

    await createNotification({
      recipientType: "sarpanch",
      village: complaint.village,
      complaintRef: complaint._id,
      complaintId: complaint.complaintId,
      type: "feedback",
      title: "Villager Feedback Received",
      message: `${complaint.complaintId}: Rated ${rating}/5 (${actuallySolved ? "Solved" : "Not fully solved"}).`
    });

    res.json({
      success: true,
      message: "Thank you for your feedback",
      complaint: {
        ...complaint.toObject(),
        status: normalizeStatus(complaint.status)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===========================
// User Notifications
// ===========================
exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipientType: "user",
      userId: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = notifications.filter((n) => !n.read).length;

    res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.notifId, recipientType: "user", userId: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notif) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }
    res.json({ success: true, notification: notif });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientType: "user", userId: req.user._id, read: false },
      { read: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
