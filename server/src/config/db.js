import mongoose from 'mongoose';
import config from './index.js';

const connectDB = async () => {
  await mongoose.connect(config.MONGO_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });
  console.log('MongoDB connected');
};

export default connectDB;
