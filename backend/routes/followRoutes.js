const express = require("express");
const router = express.Router();
const {
  toggleFollow,
  checkFollowStatus,
  getFollowCounts,
  getFollowers,
  getFollowing,
} = require("../controllers/followController");

router.post("/", toggleFollow);
router.get("/:userId/status/:targetId", checkFollowStatus);
router.get("/:userId/counts", getFollowCounts);
router.get("/:userId/followers", getFollowers);
router.get("/:userId/following", getFollowing);

module.exports = router;