const express = require("express");
const router = express.Router();
const {
  toggleBookmark,
  getUserBookmarks,
  checkBookmarkStatus,
} = require("../controllers/bookmarkController");

router.post("/", toggleBookmark);
router.get("/:userId", getUserBookmarks);
router.get("/:userId/:storyId", checkBookmarkStatus);

module.exports = router;