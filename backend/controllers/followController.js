const Follow = require("../models/Follow");
const Notification = require("../models/Notification");

// POST /api/follows — toggle
exports.toggleFollow = async (req, res) => {
  try {
    const { followerId, followerName, followingId, followingName } = req.body;

    if (followerId === followingId) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const existing = await Follow.findOne({ followerId, followingId });

    if (existing) {
      await Follow.deleteOne({ _id: existing._id });
      return res.json({ following: false });
    }

    try {
      await Follow.create({
        followerId,
        followerName: followerName || "Someone",
        followingId,
        followingName: followingName || "",
      });
    } catch (createError) {
      // Duplicate key = fast double-tap se do requests ek sath aa gayi thi.
      // Follow already ban chuka hai (pehli request se) — isko error nahi,
      // success maano taaki user ko galat "something went wrong" na dikhe.
      if (createError.code === 11000) {
        return res.json({ following: true });
      }
      throw createError;
    }

    // Purana follow-notification agar already hai to naya na banao —
    // bas usko "touch" kar do (timestamp + unread wapas set) taaki
    // baar baar follow/unfollow karne se duplicate notifications na bane.
    await Notification.findOneAndUpdate(
      {
        userId: followingId,
        type: "follow",
        fromUserId: followerId,
      },
      {
        userId: followingId,
        type: "follow",
        fromUserId: followerId,
        fromUserName: followerName || "Someone",
        storyId: null,
        storyTitle: "",
        isRead: false,
        createdAt: new Date(),
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    return res.json({ following: true });
  } catch (error) {
    console.log("toggleFollow error:", error);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/follows/:userId/status/:targetId
exports.checkFollowStatus = async (req, res) => {
  try {
    const follow = await Follow.findOne({
      followerId: req.params.userId,
      followingId: req.params.targetId,
    });
    res.json({ following: !!follow });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/follows/:userId/counts
exports.getFollowCounts = async (req, res) => {
  try {
    const followersCount = await Follow.countDocuments({ followingId: req.params.userId });
    const followingCount = await Follow.countDocuments({ followerId: req.params.userId });
    res.json({ followersCount, followingCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/follows/:userId/followers — list of people who follow this user
exports.getFollowers = async (req, res) => {
  try {
    const followers = await Follow.find({ followingId: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(
      followers.map((f) => ({
        id: f.followerId,
        name: f.followerName || "Someone",
      })),
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/follows/:userId/following — list of people this user follows
exports.getFollowing = async (req, res) => {
  try {
    const following = await Follow.find({ followerId: req.params.userId }).sort({
      createdAt: -1,
    });
    res.json(
      following.map((f) => ({
        id: f.followingId,
        name: f.followingName || "Someone",
      })),
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};