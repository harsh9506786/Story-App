const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    genre: {
      type: String,
      required: true,
    },
    coverGradient: {
      type: [String], // e.g. ["#fb7185", "#9f1239"] — jab tak Cloudinary nahi lagate
      default: ["#c17f3a", "#7a5c44"],
    },
    coverImage: {
      type: String, // Cloudinary URL — future me isse use karenge
      default: null,
    },

    // Firebase Auth se aane wala data (denormalized rakha hai fast reads ke liye,
    // taaki har baar alag se user fetch na karna pade)
    authorId: {
      type: String, // Firebase UID
      required: true,
    },
    authorName: {
      type: String,
      required: true,
    },
    authorInitials: {
      type: String,
      required: true,
    },

    readCount: {
      type: Number,
      default: 0,
    },
    likesCount: {
      type: Number,
      default: 0,
    },

    isPublished: {
      type: Boolean,
      default: true, // false = draft
    },
  },
  { timestamps: true } // createdAt, updatedAt automatically add ho jayenge
);

module.exports = mongoose.model("Story", storySchema);