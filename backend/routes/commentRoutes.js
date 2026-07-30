const express = require("express");
const router = express.Router();
const {
  getStoryComments,
  addComment,
  deleteComment,
  getCommentCount,
} = require("../controllers/commentController");

router.post("/", addComment);
router.get("/:storyId/count", getCommentCount);
router.get("/:storyId", getStoryComments);
router.delete("/:id", deleteComment);

module.exports = router;