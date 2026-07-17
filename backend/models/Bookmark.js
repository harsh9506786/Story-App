const mongoose = require("mongoose");

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: String, // Firebase UID
      required: true,
    },
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: true,
    },
  },
  { timestamps: true }
);

// Ek user ek story ko sirf ek baar bookmark kar sake (duplicate prevent)
bookmarkSchema.index({ userId: 1, storyId: 1 }, { unique: true });

module.exports = mongoose.model("Bookmark", bookmarkSchema);