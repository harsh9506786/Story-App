const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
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

// Ek user ek story ko sirf ek baar like kar sake
likeSchema.index({ userId: 1, storyId: 1 }, { unique: true });

module.exports = mongoose.model("Like", likeSchema);