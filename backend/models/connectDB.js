const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/axorvian';
  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected → ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error(
      'Make sure MongoDB is running locally (e.g. `mongod` or the MongoDB Compass/Service),\n' +
      'or set MONGO_URI in backend/.env to a reachable connection string (e.g. MongoDB Atlas).'
    );
    process.exit(1);
  }
}

module.exports = connectDB;
