const express = require("express");
const router = express.Router();
const {
  createStory,
  getAllStories,
  getTrendingStories,
  getStoryById,
  getStoriesByAuthor,
  getAuthorStats,
  incrementReadCount,
  updateStory,
  deleteStory,
} = require("../controllers/storyController");

// Specific routes pehle (in sabme koi param match wildcard nahi hota)
router.post("/", createStory);
router.get("/", getAllStories);
router.get("/trending", getTrendingStories);
router.get("/author/:authorId/stats", getAuthorStats);
router.get("/author/:authorId", getStoriesByAuthor);
router.patch("/:id/read", incrementReadCount);
router.put("/:id", updateStory);
router.delete("/:id", deleteStory);

// Generic /:id route sabse LAST me (warna upar wale specific routes match hi nahi karenge)
router.get("/:id", getStoryById);

module.exports = router;