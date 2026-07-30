const mongoose = require("mongoose");

const followSchema = new mongoose.Schema(
  {
    followerId: {
      type: String, // jo follow kar raha hai
      required: true,
    },
    followerName: {
      type: String, // display list me dikhane ke liye
      default: "",
    },
    followingId: {
      type: String, // jisko follow kiya ja raha hai
      required: true,
    },
    followingName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

module.exports = mongoose.model("Follow", followSchema);