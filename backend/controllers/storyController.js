const Story = require("../models/Story");

// POST /api/stories — naya story create karo
exports.createStory = async (req, res) => {
  try {
    const story = await Story.create(req.body);
    res.status(201).json(story);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/stories — sab published stories (Home/Explore ke liye)
exports.getAllStories = async (req, res) => {
  try {
    const { genre } = req.query;
    const filter = { isPublished: true };
    if (genre) filter.genre = genre;

    const stories = await Story.find(filter).sort({ createdAt: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/stories/trending — sabse zyada read count wali (Trending section)
exports.getTrendingStories = async (req, res) => {
  try {
    const stories = await Story.find({ isPublished: true })
      .sort({ readCount: -1 })
      .limit(10);
    res.json(stories);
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
      { new: true }
    );
    if (!story) return res.status(404).json({ message: "Story not found" });
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};