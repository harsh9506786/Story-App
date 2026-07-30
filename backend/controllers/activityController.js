const Story = require("../models/Story");
const Bookmark = require("../models/Bookmark");
const Like = require("../models/Like");
const Comment = require("../models/Comment");
const Follow = require("../models/Follow");
const ReadHistory = require("../models/ReadHistory");

// GET /api/activity/:userId — user ke recent actions ek jagah
exports.getUserActivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const PER_TYPE_LIMIT = 5; // har category se thoda le lo, phir merge karke top 5 nikalenge

    const [posted, bookmarks, likes, comments, reads, follows] = await Promise.all([
      Story.find({ authorId: userId })
        .sort({ createdAt: -1 })
        .limit(PER_TYPE_LIMIT)
        .select("title createdAt"),
      Bookmark.find({ userId })
        .sort({ createdAt: -1 })
        .limit(PER_TYPE_LIMIT)
        .populate("storyId", "title"),
      Like.find({ userId })
        .sort({ createdAt: -1 })
        .limit(PER_TYPE_LIMIT)
        .populate("storyId", "title"),
      Comment.find({ userId })
        .sort({ createdAt: -1 })
        .limit(PER_TYPE_LIMIT)
        .populate("storyId", "title"),
      ReadHistory.find({ userId })
        .sort({ lastReadAt: -1 })
        .limit(PER_TYPE_LIMIT)
        .populate("storyId", "title"),
      Follow.find({ followingId: userId })
        .sort({ createdAt: -1 })
        .limit(PER_TYPE_LIMIT),
    ]);

    const activity = [
      ...posted.map((s) => ({
        type: "posted",
        storyId: s._id,
        storyTitle: s.title,
        createdAt: s.createdAt,
      })),
      ...bookmarks
        .filter((b) => b.storyId)
        .map((b) => ({
          type: "bookmarked",
          storyId: b.storyId._id,
          storyTitle: b.storyId.title,
          createdAt: b.createdAt,
        })),
      ...likes
        .filter((l) => l.storyId)
        .map((l) => ({
          type: "liked",
          storyId: l.storyId._id,
          storyTitle: l.storyId.title,
          createdAt: l.createdAt,
        })),
      ...comments
        .filter((c) => c.storyId)
        .map((c) => ({
          type: "commented",
          storyId: c.storyId._id,
          storyTitle: c.storyId.title,
          createdAt: c.createdAt,
        })),
      ...reads
        .filter((r) => r.storyId)
        .map((r) => ({
          type: "read",
          storyId: r.storyId._id,
          storyTitle: r.storyId.title,
          createdAt: r.lastReadAt,
        })),
      ...follows.map((f) => ({
        type: "followed",
        storyId: null,
        storyTitle: f.followerName || "Someone",
        createdAt: f.createdAt,
      })),
    ];

    activity.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Sirf top 5 hi bhejo — jaise hi nayi activity aayegi, purani apne aap list se bahar chali jayegi
    res.json(activity.slice(0, 5));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};