const Complaint = require("../models/Complaint");
const Sarpanch = require("../models/Sarpanch");
const Notification = require("../models/Notification");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  PRIORITY_WEIGHT,
  VALID_STATUSES,
  VALID_PRIORITIES,
  normalizeStatus,
  normalizePriority,
  createNotification
} = require("../utils/complaintHelpers");

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

// Sarpanch Login
exports.loginSarpanch = async (req, res) => {
  try {
    const { username, password } = req.body;
    const sarpanch = await Sarpanch.findOne({ username });

    if (!sarpanch) {
      return res.status(404).json({
        success: false,
        message: "Sarpanch not found"
      });
    }

    const match = await bcrypt.compare(password, sarpanch.password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password"
      });
    }

    const token = jwt.sign(
      {
        id: sarpanch._id,
        village: sarpanch.village
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const sarpanchObj = sarpanch.toObject();
    delete sarpanchObj.password;

    res.json({
      success: true,
      token,
      sarpanch: sarpanchObj
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get complaints for this village (with priority sorting & duplicate group counts)
exports.getVillageComplaints = async (req, res) => {
  try {
    const rawComplaints = await Complaint.find({
      village: req.user.village
    }).lean();

    // Count occurrences of each duplicateGroupId in this village
    const groupCounts = new Map();
    for (const c of rawComplaints) {
      const groupKey = c.duplicateGroupId || c.complaintId;
      groupCounts.set(groupKey, (groupCounts.get(groupKey) || 0) + 1);
    }

    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    let urgentCount = 0;
    let highCount = 0;
    let duplicateCount = 0;
    let reopenedCount = 0;
    let ratingSum = 0;
    let ratingCount = 0;

    const complaints = rawComplaints.map((c) => {
      const status = normalizeStatus(c.status);
      const priority = normalizePriority(c.priority);
      const groupKey = c.duplicateGroupId || c.complaintId;
      const groupTotal = groupCounts.get(groupKey) || 1;
      const isGroupedDuplicate = Boolean(c.isPotentialDuplicate) || groupTotal > 1;

      if (status === "Pending") pending++;
      else if (status === "In Progress") inProgress++;
      else if (status === "Resolved") resolved++;

      if (status !== "Resolved") {
        if (priority === "Urgent") urgentCount++;
        else if (priority === "High") highCount++;
      }
      if (isGroupedDuplicate) duplicateCount++;
      if ((c.reopenCount || 0) > 0) reopenedCount++;
      if (c.feedback && typeof c.feedback.rating === "number") {
        ratingSum += c.feedback.rating;
        ratingCount++;
      }

      return {
        ...c,
        status,
        priority,
        duplicateGroupCount: groupTotal,
        isGroupedDuplicate
      };
    });

    // Sort: unresolved before resolved, then highest priority, then newest
    complaints.sort((a, b) => {
      const aResolved = a.status === "Resolved" ? 1 : 0;
      const bResolved = b.status === "Resolved" ? 1 : 0;
      if (aResolved !== bResolved) return aResolved - bResolved;

      const weightDiff = (PRIORITY_WEIGHT[b.priority] || 2) - (PRIORITY_WEIGHT[a.priority] || 2);
      if (weightDiff !== 0) return weightDiff;

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const total = complaints.length;

    res.json({
      success: true,
      village: req.user.village,
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        urgentCount,
        highCount,
        duplicateCount,
        reopenedCount,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
        avgRating: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : null
      },
      complaints
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update complaint status (Pending, In Progress, Resolved) + villager notification
exports.updateComplaintStatus = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.village !== req.user.village) {
      return res.status(403).json({ success: false, message: "Not authorized for this village complaint" });
    }

    const incomingStatus = req.body.status === "Completed" ? "Resolved" : req.body.status;
    if (!VALID_STATUSES.includes(incomingStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed values: Pending, In Progress, Resolved"
      });
    }

    const previousStatus = normalizeStatus(complaint.status);
    const note = String(req.body.note || req.body.statusRemark || "").trim();

    complaint.status = incomingStatus;
    if (note) {
      complaint.statusRemark = note;
    }

    if (req.body.priority && VALID_PRIORITIES.includes(req.body.priority)) {
      complaint.priority = req.body.priority;
    }

    complaint.statusHistory.push({
      status: incomingStatus,
      note: note || `Status updated to ${incomingStatus}`,
      changedBy: req.user.name || "Sarpanch",
      changedAt: new Date()
    });

    await complaint.save();

    if (previousStatus !== incomingStatus || note) {
      await createNotification({
        recipientType: "user",
        userId: complaint.userId,
        village: complaint.village,
        complaintRef: complaint._id,
        complaintId: complaint.complaintId,
        type: "status_change",
        title: `Complaint ${incomingStatus}`,
        message: note
          ? `Your complaint ${complaint.complaintId} (${complaint.category}) is now ${incomingStatus}. Note: ${note}`
          : `Your complaint ${complaint.complaintId} (${complaint.category}) moved from ${previousStatus} to ${incomingStatus}.`
      });
    }

    res.json({
      success: true,
      complaint: {
        ...complaint.toObject(),
        status: normalizeStatus(complaint.status),
        priority: normalizePriority(complaint.priority)
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update complaint priority
exports.updateComplaintPriority = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.village !== req.user.village) {
      return res.status(403).json({ success: false, message: "Not authorized for this village complaint" });
    }

    const { priority } = req.body;
    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({ success: false, message: "Invalid priority" });
    }

    complaint.priority = priority;
    await complaint.save();

    res.json({
      success: true,
      complaint: {
        ...complaint.toObject(),
        status: normalizeStatus(complaint.status)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Sarpanch Notifications
exports.getSarpanchNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipientType: "sarpanch",
      village: req.user.village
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

exports.markSarpanchNotificationRead = async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.notifId, recipientType: "sarpanch", village: req.user.village },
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

exports.markAllSarpanchNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientType: "sarpanch", village: req.user.village, read: false },
      { read: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.registerSarpanch = async (req, res) => {
  try {
    // Delete old sarpanch accounts (optional)
    await Sarpanch.deleteMany({});

    const sarpanchs = [
      {
        name: "Dathi Sarpanch",
        username: "dathi",
        password: await bcrypt.hash("dathi123", 10),
        mandal: "Kothavalasa",
        village: "Dathi"
      },
      {
        name: "Kothavalasa Sarpanch",
        username: "kothavalasa",
        password: await bcrypt.hash("kothavalasa123", 10),
        mandal: "Kothavalasa",
        village: "Kothavalasa"
      },
      {
        name: "Kantakapalli Sarpanch",
        username: "kantakapalli",
        password: await bcrypt.hash("kantakapalli123", 10),
        mandal: "Kothavalasa",
        village: "Kantakapalli"
      },
      {
        name: "Nelivada Sarpanch",
        username: "nelivada",
        password: await bcrypt.hash("nelivada123", 10),
        mandal: "Kothavalasa",
        village: "Nelivada"
      },
      {
        name: "Piridi Sarpanch",
        username: "piridi",
        password: await bcrypt.hash("piridi123", 10),
        mandal: "Bobbili",
        village: "Piridi"
      },
      {
        name: "Bobbili Sarpanch",
        username: "bobbili",
        password: await bcrypt.hash("bobbili123", 10),
        mandal: "Bobbili",
        village: "Bobbili"
      },
      {
        name: "Rangarayapuram Sarpanch",
        username: "rangarayapuram",
        password: await bcrypt.hash("rangarayapuram123", 10),
        mandal: "Bobbili",
        village: "Rangarayapuram"
      },
      {
        name: "Ayyannapeta Sarpanch",
        username: "ayyannapeta",
        password: await bcrypt.hash("ayyannapeta123", 10),
        mandal: "Vizianagaram",
        village: "Ayyannapeta"
      },
      {
        name: "Gunkalam Sarpanch",
        username: "gunkalam",
        password: await bcrypt.hash("gunkalam123", 10),
        mandal: "Vizianagaram",
        village: "Gunkalam"
      },
      {
        name: "Koratam Sarpanch",
        username: "koratam",
        password: await bcrypt.hash("koratam123", 10),
        mandal: "Vizianagaram",
        village: "Koratam"
      }
    ];

    await Sarpanch.insertMany(sarpanchs);

    res.status(201).json({
      success: true,
      message: "All Sarpanch accounts created successfully."
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Change Sarpanch Password
exports.changeSarpanchPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Both current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters long" });
    }

    const sarpanchId = req.admin?._id || req.user?._id;
    const sarpanch = await Sarpanch.findById(sarpanchId);

    if (!sarpanch) {
      return res.status(404).json({ success: false, message: "Sarpanch not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, sarpanch.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Incorrect current password" });
    }

    sarpanch.password = newPassword;
    await sarpanch.save();

    res.json({
      success: true,
      message: "Password updated successfully"
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
