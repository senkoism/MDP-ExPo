import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDb = async (): Promise<void> => {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(env.mongodbUri);
};

