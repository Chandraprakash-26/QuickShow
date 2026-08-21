import axios from 'axios';
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import User from '../models/User.js';
import Theatre from '../models/Theatre.js';
import { clerkClient } from '@clerk/express';

const defaultTheatres = [
  {
    name: "PVR Cinemas",
    location: "Central Mall",
    address: "MG Road, Beside Benz Circle",
    city: "Vijayawada",
    state: "Andhra Pradesh",
    screen: "Screen 1",
    totalSeats: 98,
    isActive: true
  },
  {
    name: "INOX",
    location: "LEPL Icon Mall",
    address: "Patamata Main Road",
    city: "Vijayawada",
    state: "Andhra Pradesh",
    screen: "Screen 2",
    totalSeats: 98,
    isActive: true
  },
  {
    name: "Asian Cinemas",
    location: "Sailaja Complex",
    address: "Governorpet Main Road",
    city: "Vijayawada",
    state: "Andhra Pradesh",
    screen: "Screen 1",
    totalSeats: 98,
    isActive: true
  },
  {
    name: "Cinepolis",
    location: "PVP Square Mall",
    address: "MG Road, Labbipet",
    city: "Vijayawada",
    state: "Andhra Pradesh",
    screen: "Screen 3",
    totalSeats: 98,
    isActive: true
  },
  {
    name: "AMB Cinemas",
    location: "Gachibowli",
    address: "Sarath City Capital Mall, Kondapur",
    city: "Hyderabad",
    state: "Telangana",
    screen: "Screen 1",
    totalSeats: 98,
    isActive: true
  }
];

export const seedDatabase = async () => {
  try {
    // 1. Sync Clerk users to MongoDB
    try {
      const userList = await clerkClient.users.getUserList({ limit: 50 });
      for (const u of userList.data) {
        const email = u.emailAddresses?.[0]?.emailAddress || '';
        const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || email.split('@')[0] || 'User';
        const image = u.imageUrl || 'https://www.gravatar.com/avatar?d=mp';
        await User.findByIdAndUpdate(
          u.id,
          { _id: u.id, name, email, image },
          { upsert: true, returnDocument: 'after' }
        );
      }
      console.log(`Synced ${userList.data.length} Clerk users to MongoDB.`);
    } catch (clerkErr) {
      console.warn('Notice: Clerk user sync skipped:', clerkErr.message);
    }

    // 2. Ensure default theatres exist
    let theatresCount = await Theatre.countDocuments();
    if (theatresCount === 0) {
      await Theatre.insertMany(defaultTheatres);
      console.log(`Seeded ${defaultTheatres.length} initial theatres.`);
    }

    const activeTheatres = await Theatre.find({ isActive: true });

    // 3. Migrate any existing shows that lack theatre assignment
    const unassignedShows = await Show.find({
      $or: [{ theatre: { $exists: false } }, { theatre: null }]
    });

    if (unassignedShows.length > 0 && activeTheatres.length > 0) {
      for (let i = 0; i < unassignedShows.length; i++) {
        const t = activeTheatres[i % activeTheatres.length];
        await Show.findByIdAndUpdate(unassignedShows[i]._id, {
          theatre: t._id,
          screen: t.screen || 'Screen 1'
        });
      }
      console.log(`Assigned theatres to ${unassignedShows.length} existing shows.`);
    }

    // 4. Check if upcoming shows already exist
    const showCount = await Show.countDocuments({ showDateTime: { $gte: new Date() } });
    if (showCount > 0) {
      console.log(`Database already has ${showCount} active upcoming shows across ${activeTheatres.length} theatres.`);
      return;
    }

    const showTimes = ['10:30', '14:00', '17:30', '21:00'];
    const showPrices = [200, 250, 300, 350];
    let movieIdsForShows = [];

    try {
      console.log('Seeding initial movies and upcoming shows from TMDB...');
      const tmdbRes = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
        headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` },
        timeout: 5000
      });

      const moviesList = (tmdbRes.data.results || []).slice(0, 6);

      for (const movieItem of moviesList) {
        const movieId = movieItem.id.toString();
        let movie = await Movie.findById(movieId);
        if (!movie) {
          try {
            const [detailsRes, creditsRes] = await Promise.all([
              axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
                headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` },
                timeout: 5000
              }),
              axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
                headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` },
                timeout: 5000
              })
            ]);

            const d = detailsRes.data;
            const c = creditsRes.data;

            movie = await Movie.create({
              _id: movieId,
              title: d.title,
              overview: d.overview,
              poster_path: d.poster_path,
              backdrop_path: d.backdrop_path,
              genres: d.genres || [],
              casts: c.cast || [],
              release_date: d.release_date,
              original_language: d.original_language,
              tagline: d.tagline || '',
              vote_average: d.vote_average || 7.0,
              runtime: d.runtime || 120
            });
          } catch (fetchErr) {
            console.error(`Failed to fetch details for movie ${movieId}:`, fetchErr.message);
            continue;
          }
        }
        movieIdsForShows.push(movieId);
      }
    } catch (tmdbErr) {
      console.warn('Notice: TMDB API unreachable, using existing MongoDB movies for upcoming shows:', tmdbErr.message);
      const existingMovies = await Movie.find({}, { _id: 1 }).limit(10);
      movieIdsForShows = existingMovies.map(m => m._id.toString());
    }

    if (movieIdsForShows.length === 0) {
      console.warn('No movies available to seed upcoming shows.');
      return;
    }

    for (let mIdx = 0; mIdx < movieIdsForShows.length; mIdx++) {
      const movieId = movieIdsForShows[mIdx];

      // Create shows for the next 7 days across active theatres
      const showsToInsert = [];
      const basePrice = showPrices[mIdx % showPrices.length];

      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const showDate = new Date();
        showDate.setDate(showDate.getDate() + dayOffset);

        for (const timeStr of showTimes) {
          const [h, m] = timeStr.split(':');
          const dt = new Date(showDate);
          dt.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);

          // Only add future shows
          if (dt > new Date()) {
            const assignedTheatre = activeTheatres.length > 0 ? activeTheatres[(dayOffset + showsToInsert.length) % activeTheatres.length] : null;
            showsToInsert.push({
              movie: movieId,
              theatre: assignedTheatre?._id,
              screen: assignedTheatre?.screen || 'Screen 1',
              showDateTime: dt,
              showPrice: basePrice,
              occupiedSeats: {}
            });
          }
        }
      }

      if (showsToInsert.length > 0) {
        await Show.insertMany(showsToInsert);
      }
    }

    const totalShows = await Show.countDocuments();
    const totalMovies = await Movie.countDocuments();
    console.log(`Database seeded successfully! Movies: ${totalMovies}, Total Shows: ${totalShows}`);
  } catch (err) {
    console.error('Error in seedDatabase:', err.message);
  }
};
