const Story = require("../models/Story");
const Follow = require("../models/Follow");
const Notification = require("../models/Notification");

// Jab koi author story publish kare, uske sabhi followers ko notify karo.
// Bulk insertMany use kiya hai taaki 100s followers ho to bhi ek hi query me ho jaye.
async function notifyFollowersOfNewStory({ authorId, authorName, storyId, storyTitle }) {
  const followers = await Follow.find({ followingId: authorId }).select("followerId");
  if (followers.length === 0) return;

  const notifications = followers.map((f) => ({
    userId: f.followerId,
    type: "new_story",
    fromUserId: authorId,
    fromUserName: authorName,
    storyId,
    storyTitle,
  }));

  await Notification.insertMany(notifications);
}

// POST /api/stories — naya story create karo
exports.createStory = async (req, res) => {
  try {
    const story = await Story.create(req.body);

    if (story.isPublished) {
      notifyFollowersOfNewStory({
        authorId: story.authorId,
        authorName: story.authorName,
        storyId: story._id,
        storyTitle: story.title,
      }).catch((err) => console.log("Follower notify error:", err));
    }

    res.status(201).json(story);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/stories — sab published stories (Home/Explore ke liye)
exports.getAllStories = async (req, res) => {
  try {
    const { genre, page = 1, limit = 10 } = req.query;
    const filter = { isPublished: true };
    if (genre) filter.genre = genre;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const stories = await Story.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const totalCount = await Story.countDocuments(filter);
    const hasMore = skip + stories.length < totalCount;

    res.json({ stories, hasMore, totalCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stories/trending — sabse zyada read count wali (Trending section + "See All")
exports.getTrendingStories = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const filter = { isPublished: true };

    const stories = await Story.find(filter)
      .sort({ readCount: -1 })
      .skip(skip)
      .limit(limitNum);

    const totalCount = await Story.countDocuments(filter);
    const hasMore = skip + stories.length < totalCount;

    res.json({ stories, hasMore, totalCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stories/:id — story reader screen ke liye
exports.getStoryById = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stories/author/:authorId — ek user ki saari stories (Library/Profile)
exports.getStoriesByAuthor = async (req, res) => {
  try {
    const stories = await Story.find({ authorId: req.params.authorId }).sort({
      createdAt: -1,
    });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/stories/:id/read — read count badhao
exports.incrementReadCount = async (req, res) => {
  try {
    const story = await Story.findByIdAndUpdate(
      req.params.id,
      { $inc: { readCount: 1 } },
      { new: true },
    );
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/stories/:id — update karo (edit ya draft->publish)
exports.updateStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });

    // Sirf author hi edit kar sake
    if (story.authorId !== req.body.authorId) {
      return res
        .status(403)
        .json({ message: "Not authorized to edit this story" });
    }

    const wasPublished = story.isPublished;

    const updated = await Story.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Draft → Published transition (not just any edit to an already-live story)
    if (!wasPublished && updated.isPublished) {
      notifyFollowersOfNewStory({
        authorId: updated.authorId,
        authorName: updated.authorName,
        storyId: updated._id,
        storyTitle: updated.title,
      }).catch((err) => console.log("Follower notify error:", err));
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/stories/:id
exports.deleteStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });

    // Sirf author hi delete kar sake (query param se authorId check)
    if (story.authorId !== req.query.authorId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this story" });
    }

    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: "Story deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stories/author/:authorId/stats
exports.getAuthorStats = async (req, res) => {
  try {
    const stories = await Story.find({
      authorId: req.params.authorId,
      isPublished: true,
    });

    const totalStories = stories.length;
    const totalReads = stories.reduce((sum, s) => sum + s.readCount, 0);
    const totalLikes = stories.reduce((sum, s) => sum + s.likesCount, 0);

    res.json({ totalStories, totalReads, totalLikes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};