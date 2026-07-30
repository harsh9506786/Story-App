const ReadHistory = require("../models/ReadHistory");

// POST /api/read-history — record karo ki user ne ye story padhi
exports.recordRead = async (req, res) => {
  try {
    const { userId, storyId } = req.body;
    if (!userId || !storyId) {
      return res.status(400).json({ message: "userId and storyId required" });
    }

    // Upsert — agar pehle se exist karta hai to sirf lastReadAt update karo,
    // warna naya record banao (isse duplicate na banein)
    await ReadHistory.findOneAndUpdate(
      { userId, storyId },
      { lastReadAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/read-history/:userId/count — kitni distinct stories padhi hain
exports.getReadCount = async (req, res) => {
  try {
    const count = await ReadHistory.countDocuments({ userId: req.params.userId });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};