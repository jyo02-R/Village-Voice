const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const { protectUser } = require("../middleware/auth");

const {
  addComplaint,
  checkDuplicateComplaint,
  getPublicStats,
  getComplaintMedia,
  getMyComplaints,
  reopenComplaint,
  submitFeedback,
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead
} = require("../controllers/complaintController");

// Static & specific routes BEFORE /:userId
router.get("/stats", getPublicStats);
router.get("/media/:mediaId", getComplaintMedia);
router.post("/check-duplicate", checkDuplicateComplaint);

router.get("/notifications/my", protectUser, getMyNotifications);
router.put("/notifications/read-all", protectUser, markAllNotificationsRead);
router.put("/notifications/:notifId/read", protectUser, markNotificationRead);

router.post(
  "/",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "audio", maxCount: 1 }
  ]),
  addComplaint
);

router.put("/:id/reopen", protectUser, reopenComplaint);
router.put("/:id/feedback", protectUser, submitFeedback);

router.get("/:userId", getMyComplaints);

module.exports = router;
