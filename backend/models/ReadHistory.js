const mongoose = require("mongoose");

const readHistorySchema = new mongoose.Schema(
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
    lastReadAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ek user-story combo sirf ek baar track ho (repeat reads count nahi badhayenge "Stories Read" me)
readHistorySchema.index({ userId: 1, storyId: 1 }, { unique: true });

module.exports = mongoose.model("ReadHistory", readHistorySchema);