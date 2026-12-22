import mongoose from 'mongoose';
import app from '../src/app.js';
import env from '../src/config/env.js';

// Cache the DB connection across serverless invocations
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI);
    isConnected = true;
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
};

export default async function handler(req, res) {
  await connectDB();
  return app(req, res);
}
