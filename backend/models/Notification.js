const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: String, 
      required: true,
    },
    type: {
      type: String,
      enum: ["like", "bookmark", "follow", "comment", "new_story"],
      required: true,
    },
    fromUserId: {
      type: String, 
      required: true,
    },
    fromUserName: {
      type: String,
      required: true,
    },
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: false,
    },
    storyTitle: {
      type: String,
      required: false,        // 👈 pehle true tha, ab false
      default: "",             // 👈 add kiya
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", notificationSchema);