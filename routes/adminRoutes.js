const express = require("express");
const router = express.Router();

const {
  loginSarpanch,
  registerSarpanch,
  getVillageComplaints,
  updateComplaintStatus,
  updateComplaintPriority,
  getSarpanchNotifications,
  markSarpanchNotificationRead,
  markAllSarpanchNotificationsRead,
  changeSarpanchPassword
} = require("../controllers/adminController");

const { protectAdmin } = require("../middleware/auth");

router.post("/login", loginSarpanch);
router.post("/register", registerSarpanch);
router.get("/complaints", protectAdmin, getVillageComplaints);
router.put("/complaints/:id", protectAdmin, updateComplaintStatus);
router.put("/complaints/:id/priority", protectAdmin, updateComplaintPriority);
router.get("/notifications", protectAdmin, getSarpanchNotifications);
router.put("/notifications/read-all", protectAdmin, markAllSarpanchNotificationsRead);
router.put("/notifications/:notifId/read", protectAdmin, markSarpanchNotificationRead);
router.put("/change-password", protectAdmin, changeSarpanchPassword);

module.exports = router;
