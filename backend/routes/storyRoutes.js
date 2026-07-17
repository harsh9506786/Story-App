const express = require("express");
const router = express.Router();
const {
  createStory,
  getAllStories,
  getTrendingStories,
  getStoryById,
  getStoriesByAuthor,
  incrementReadCount
} = require("../controllers/storyController");

router.post("/", createStory);
router.get("/", getAllStories);
router.get("/trending", getTrendingStories);
router.get("/author/:authorId", getStoriesByAuthor);
router.get("/:id", getStoryById);
router.patch("/:id/read", incrementReadCount); 

module.exports = router;