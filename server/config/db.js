import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/darshanease';
  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      family: 4
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB (${mongoUri}): ${error.message}`);
    console.error('Make sure MongoDB is running on port 27017 or update MONGO_URI in server/.env.');
    process.exit(1);
  }
};

export default connectDB;
