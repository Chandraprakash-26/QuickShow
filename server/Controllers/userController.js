import { clerkClient } from "@clerk/express";
import Booking from "../models/Booking.js";
import Movie from "../models/Movie.js";
import { ensureUserInDB } from "../configs/userHelper.js";
import { getAuthenticatedUserId } from "../middleware/auth.js";

// API Controller Function to Get User Bookings
export const getUserBookings = async (req, res) => {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return res.json({ success: false, message: "User not authenticated", bookings: [] });
    }

    await ensureUserInDB(userId);

    const bookings = await Booking.find({ user: userId })
      .populate({
        path: "show",
        populate: [{ path: "movie" }, { path: "theatre" }]
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings: bookings.filter(b => b.show && b.show.movie) });
  } catch (error) {
    console.error("Error fetching user bookings:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API Controller Function to update Favorite Movie in Clerk User Metadata
export const updateFavorite = async (req, res) => {
  try {
    const { movieId } = req.body;
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return res.json({ success: false, message: "Please log in to manage favorites." });
    }

    await ensureUserInDB(userId);

    const user = await clerkClient.users.getUser(userId);
    const privateMetadata = user.privateMetadata || {};
    let favorites = Array.isArray(privateMetadata.favorites) ? [...privateMetadata.favorites] : [];

    if (!favorites.includes(movieId)) {
      favorites.push(movieId);
    } else {
      favorites = favorites.filter(item => item !== movieId);
    }

    await clerkClient.users.updateUserMetadata(userId, {
      privateMetadata: {
        ...privateMetadata,
        favorites
      }
    });

    res.json({ success: true, message: "Favorites updated successfully" });
  } catch (error) {
    console.error("Error updating favorite:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API Controller Function to Get User's Favorite Movies
export const getFavourites = async (req, res) => {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return res.json({ success: true, movies: [] });
    }

    const user = await clerkClient.users.getUser(userId);
    const favorites = user.privateMetadata?.favorites || [];

    if (!favorites || favorites.length === 0) {
      return res.json({ success: true, movies: [] });
    }

    // Getting movies from database
    const movies = await Movie.find({ _id: { $in: favorites } });

    res.json({ success: true, movies });
  } catch (error) {
    if (error.status === 404 || error.message?.includes('Not Found')) {
      return res.json({ success: true, movies: [] });
    }
    console.error("Error fetching favorites:", error.message);
    res.json({ success: false, message: error.message });
  }
};
