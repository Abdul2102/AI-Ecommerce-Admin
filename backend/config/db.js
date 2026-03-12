const mongoose = require('mongoose');
const dns = require('dns');

// Force Node.js to use Google's DNS (8.8.8.8) for resolving MongoDB Atlas SRV records.
// This fixes the "querySrv ECONNREFUSED" error on networks with broken DNS resolvers.
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async (retries = 5, delay = 3000) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const conn = await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 15000,
                socketTimeoutMS: 45000,
                family: 4, // Force IPv4
            });
            console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
            return;
        } catch (error) {
            console.error(`❌ MongoDB Attempt ${attempt}/${retries} failed: ${error.message}`);
            if (attempt < retries) {
                console.log(`⏳ Retrying in ${delay / 1000}s...`);
                await new Promise((res) => setTimeout(res, delay));
            } else {
                console.error('❌ All MongoDB connection attempts failed.');
                console.error('👉 1. Make sure your Atlas cluster is not paused at cloud.mongodb.com');
                console.error('👉 2. Add 0.0.0.0/0 to Network Access in Atlas');
                process.exit(1);
            }
        }
    }
};

module.exports = connectDB;
