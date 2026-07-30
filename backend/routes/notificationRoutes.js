const express = require("express");
const router = express.Router();
const {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

router.get("/:userId", getUserNotifications);
router.get("/:userId/unread-count", getUnreadCount);
router.patch("/:id/read", markAsRead);
router.patch("/:userId/read-all", markAllAsRead);
router.delete("/:id", deleteNotification);

module.exports = router;
