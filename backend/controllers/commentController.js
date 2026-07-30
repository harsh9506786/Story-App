const Comment = require("../models/Comment");
const Story = require("../models/Story");
const Notification = require("../models/Notification");

// GET /api/comments/:storyId
exports.getStoryComments = async (req, res) => {
  try {
    const comments = await Comment.find({ storyId: req.params.storyId }).sort({
      createdAt: -1,
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/comments
exports.addComment = async (req, res) => {
  try {
    const { storyId, userId, userName, userInitials, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const comment = await Comment.create({
      storyId,
      userId,
      userName,
      userInitials,
      text: text.trim(),
    });

    // Story owner ko notification bhejo, sirf agar khud ki story pe comment na kiya ho
    const story = await Story.findById(storyId);
    if (story && story.authorId !== userId) {
      await Notification.create({
        userId: story.authorId,
        type: "comment",
        fromUserId: userId,
        fromUserName: userName || "Someone",
        storyId: story._id,
        storyTitle: story.title,
      });
    }

    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/comments/:id
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.userId !== req.query.userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/comments/:storyId/count
exports.getCommentCount = async (req, res) => {
  try {
    const count = await Comment.countDocuments({ storyId: req.params.storyId });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};