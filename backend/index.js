const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const storyRoutes = require("./routes/storyRoutes");
const bookmarkRoutes = require("./routes/bookmarkRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const likeRoutes = require("./routes/likeRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const followRoutes = require("./routes/followRoutes");
const commentRoutes = require("./routes/commentRoutes");
const activityRoutes = require("./routes/activityRoutes");
const app = express();

connectDB();

// Core middleware MUST come before any routes — otherwise req.body
// is undefined for every route registered above this point.
app.use(cors());
app.use(express.json());

app.use("/api/stories", storyRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activity", activityRoutes);

app.get("/", (req, res) => {
  res.send("Shrutika API is running 🚀");
});

// Lightweight route for uptime/keep-alive pings (e.g. cron-job.org).
// Returns minimal JSON so ping services never flag it as "too large".
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));