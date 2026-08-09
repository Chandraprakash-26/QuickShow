import { clerkClient } from '@clerk/express';
import User from '../models/User.js';

export const ensureUserInDB = async (userId) => {
  if (!userId) return null;
  try {
    let user = await User.findById(userId);
    if (!user) {
      const clerkUser = await clerkClient.users.getUser(userId);
      const email = clerkUser.emailAddresses?.[0]?.emailAddress || '';
      const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || email.split('@')[0] || 'User';
      const image = clerkUser.imageUrl || 'https://www.gravatar.com/avatar?d=mp';
      user = await User.findByIdAndUpdate(
        userId,
        { _id: userId, name, email, image },
        { upsert: true, returnDocument: 'after' }
      );
      console.log(`Synced user ${userId} (${name}) to MongoDB.`);
    }
    return user;
  } catch (err) {
    console.error(`Error ensuring user ${userId} in DB:`, err.message);
    return null;
  }
};
