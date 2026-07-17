const mongoose = require("mongoose");
const dns = require("dns");

// Reliable DNS servers use karo (Atlas SRV lookup fix)
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connected`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1); // server ko crash kar do agar DB connect na ho, taaki silently broken state me na chale
  }
};

module.exports = connectDB;
