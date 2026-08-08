import mongoose from 'mongoose';
import { seedDatabase } from './seedData.js';

const connectDB = async () => {
  try {
    mongoose.connection.on('connected', () => console.log('Database connected successfully'));
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
    let connected = false;

    // If a remote MongoDB Atlas URI is specified, try it first
    if (uri && !uri.includes('127.0.0.1') && !uri.includes('localhost')) {
      try {
        const fullUri = uri.includes('CineVault') ? uri : `${uri.replace(/\/$/, '')}/CineVault`;
        await mongoose.connect(fullUri, { serverSelectionTimeoutMS: 3000 });
        connected = true;
      } catch (err) {
        console.warn('Notice: Remote MongoDB connection failed, falling back to local MongoDB:', err.message);
      }
    }

    if (!connected) {
      await mongoose.connect('mongodb://127.0.0.1:27017/CineVault', { serverSelectionTimeoutMS: 5000 });
      console.log('Connected to local MongoDB (mongodb://127.0.0.1:27017/CineVault)');
    }

    // Automatically ensure initial seed data and users are present
    await seedDatabase();
  } catch (err) {
    console.error('Database connection error:', err.message);
  }
};

export default connectDB;
