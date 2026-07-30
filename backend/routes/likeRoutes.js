const express = require("express");
const router = express.Router();
const { toggleLike, checkLikeStatus } = require("../controllers/likeController");

router.post("/", toggleLike);
router.get("/:userId/:storyId", checkLikeStatus);

module.exports = router;