const Like = require("../models/Like");
const Story = require("../models/Story");
const Notification = require("../models/Notification");

exports.toggleLike = async (req, res) => {
  try {
    const { userId, userName, storyId } = req.body;

    const existing = await Like.findOne({ userId, storyId });

    if (existing) {
      await Like.deleteOne({ _id: existing._id });
      await Story.findByIdAndUpdate(storyId, { $inc: { likesCount: -1 } });
      return res.json({ liked: false });
    } else {
      await Like.create({ userId, storyId });
      const story = await Story.findByIdAndUpdate(
        storyId,
        { $inc: { likesCount: 1 } },
        { new: true },
      );

      // Notification banao, sirf agar khud ki story pe like na kiya ho
      if (story && story.authorId !== userId) {
        await Notification.create({
          userId: story.authorId,
          type: "like",
          fromUserId: userId,
          fromUserName: userName || "Someone",
          storyId: story._id,
          storyTitle: story.title,
        });
      }

      return res.json({ liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/likes/:userId/:storyId — status check karo
exports.checkLikeStatus = async (req, res) => {
  try {
    const like = await Like.findOne({
      userId: req.params.userId,
      storyId: req.params.storyId,
    });
    res.json({ liked: !!like });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
