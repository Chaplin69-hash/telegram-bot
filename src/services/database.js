import mongoose from 'mongoose';
import config from '../config/index.js';
import { logger } from '../middleware/logger.js';

export async function connectDB() {
  try {
    await mongoose.connect(config.db.uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting reconnect...');
    });

    return mongoose.connection;
  } catch (err) {
    logger.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
