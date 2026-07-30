const Bookmark = require("../models/Bookmark");

// POST /api/bookmarks — toggle (agar hai to hatao, nahi hai to add karo)
const Story = require("../models/Story");
const Notification = require("../models/Notification");

exports.toggleBookmark = async (req, res) => {
  try {
    const { userId, userName, storyId } = req.body;

    const existing = await Bookmark.findOne({ userId, storyId });

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      return res.json({ bookmarked: false });
    } else {
      await Bookmark.create({ userId, storyId });

      const story = await Story.findById(storyId);
      if (story && story.authorId !== userId) {
        await Notification.create({
          userId: story.authorId,
          type: "bookmark",
          fromUserId: userId,
          fromUserName: userName || "Someone",
          storyId: story._id,
          storyTitle: story.title,
        });
      }

      return res.json({ bookmarked: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// GET /api/bookmarks/:userId — user ki saari bookmarked stories (populated)
exports.getUserBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.params.userId })
      .populate("storyId")
      .sort({ createdAt: -1 });

    // sirf story data return karo, bookmark wrapper nahi
    const stories = bookmarks
      .filter((b) => b.storyId) // agar story delete ho gayi ho to skip
      .map((b) => b.storyId);

    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bookmarks/:userId/:storyId — check status (story reader ke liye)
exports.checkBookmarkStatus = async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({
      userId: req.params.userId,
      storyId: req.params.storyId,
    });
    res.json({ bookmarked: !!bookmark });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
