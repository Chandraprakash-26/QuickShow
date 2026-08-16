import axios from "axios";
import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import Theatre from "../models/Theatre.js";

// API to get now playing movies from TMDB API
export const getNowPlayingMovies = async (req, res) => {
  try {
    const { data } = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
      headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
    });
    const movies = data.results || [];
    res.json({ success: true, movies: movies });
  } catch (err) {
    console.error("Error fetching now playing movies:", err.message);
    res.json({ success: false, message: err.message });
  }
};

// API to add a new show to the database (Admin only)
export const addShow = async (req, res) => {
  try {
    const { movieId, theatreId, screen, showsInput, showPrice } = req.body;

    if (!movieId) {
      return res.json({ success: false, message: "Please select a movie" });
    }

    if (!showsInput || !Array.isArray(showsInput) || showsInput.length === 0) {
      return res.json({ success: false, message: "Please provide show dates and times" });
    }

    if (!showPrice || Number(showPrice) <= 0) {
      return res.json({ success: false, message: "Please provide a valid ticket price" });
    }

    // Resolve Theatre
    let theatre = null;
    if (theatreId) {
      theatre = await Theatre.findById(theatreId);
      if (!theatre) {
        return res.json({ success: false, message: "Selected theatre not found" });
      }
      if (!theatre.isActive) {
        return res.json({ success: false, message: "Selected theatre is currently inactive and cannot accept new shows" });
      }
    } else {
      theatre = await Theatre.findOne({ isActive: true });
    }

    const screenName = screen?.trim() || theatre?.screen || "Screen 1";

    let movie = await Movie.findById(movieId);
    if (!movie) {
      const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
          headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
        }),
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
          headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
        })
      ]);

      const movieApiData = movieDetailsResponse.data;
      const movieCreditsData = movieCreditsResponse.data;

      const movieDetails = {
        _id: movieId,
        title: movieApiData.title,
        overview: movieApiData.overview,
        poster_path: movieApiData.poster_path,
        backdrop_path: movieApiData.backdrop_path,
        genres: movieApiData.genres || [],
        casts: movieCreditsData.cast || [],
        release_date: movieApiData.release_date,
        original_language: movieApiData.original_language,
        tagline: movieApiData.tagline || "",
        vote_average: movieApiData.vote_average || 0,
        runtime: movieApiData.runtime || 0,
      };

      // Add movie to the database
      movie = await Movie.create(movieDetails);
    }

    // Conflict Check (Requirement 19: prevent conflicting show on same theatre/screen/time)
    const showsToCreate = [];
    for (const show of showsInput) {
      const showDate = show.date;
      for (const time of (show.time || [])) {
        const dateTimeString = `${showDate}T${time}`;
        const dt = new Date(dateTimeString);

        if (theatre) {
          const conflict = await Show.findOne({
            theatre: theatre._id,
            screen: screenName,
            showDateTime: dt
          }).populate('movie');

          if (conflict) {
            const conflictTitle = conflict.movie?.title || "another show";
            return res.json({
              success: false,
              message: `This theatre screen already has a show scheduled at ${time} on ${showDate} for "${conflictTitle}".`
            });
          }
        }

        showsToCreate.push({
          movie: movieId,
          theatre: theatre?._id,
          screen: screenName,
          showDateTime: dt,
          showPrice: Number(showPrice),
          occupiedSeats: {}
        });
      }
    }

    if (showsToCreate.length > 0) {
      await Show.insertMany(showsToCreate);
    }

    res.json({
      success: true,
      message: `Successfully scheduled ${showsToCreate.length} show(s) at ${theatre?.name || 'theatre'} (${screenName}).`
    });
  } catch (err) {
    console.error("Error adding show:", err.message);
    res.json({ success: false, message: err.message });
  }
};

// API to get all shows (unique movies) from the database
export const getShows = async (req, res) => {
  try {
    const shows = await Show.find({ showDateTime: { $gte: new Date() } })
      .populate('movie')
      .populate('theatre')
      .sort({ showDateTime: 1 });

    // filter unique movies by ID
    const uniqueMovies = [];
    const seenMovieIds = new Set();
    for (const show of shows) {
      if (show.movie && !seenMovieIds.has(show.movie._id.toString())) {
        seenMovieIds.add(show.movie._id.toString());
        uniqueMovies.push(show.movie);
      }
    }

    res.json({ success: true, shows: uniqueMovies });
  } catch (error) {
    console.error("Error fetching shows:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get a single show / movie schedule with grouped theatres and showtimes
export const getShow = async (req, res) => {
  try {
    const { movieId } = req.params;
    // get all upcoming shows for the movie
    const shows = await Show.find({ movie: movieId, showDateTime: { $gte: new Date() } })
      .populate('theatre')
      .sort({ showDateTime: 1 });

    let movie = await Movie.findById(movieId);

    // If movie not yet cached in DB, fetch from TMDB
    if (!movie) {
      try {
        const [detailsRes, creditsRes] = await Promise.all([
          axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
          }),
          axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
            headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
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
          tagline: d.tagline || "",
          vote_average: d.vote_average || 0,
          runtime: d.runtime || 0,
        });
      } catch (tmdbErr) {
        console.warn("Could not fetch movie from TMDB:", tmdbErr.message);
      }
    }

    if (!movie) {
      return res.json({ success: false, message: "Movie not found" });
    }

    const dateTime = {};
    const theatresByDate = {};

    shows.forEach((show) => {
      const date = show.showDateTime.toISOString().split("T")[0];

      // Backward compatible dateTime map
      if (!dateTime[date]) {
        dateTime[date] = [];
      }
      dateTime[date].push({
        time: show.showDateTime,
        showId: show._id,
        showPrice: show.showPrice,
        theatre: show.theatre ? {
          _id: show.theatre._id,
          name: show.theatre.name,
          location: show.theatre.location,
          address: show.theatre.address,
          city: show.theatre.city,
          screen: show.screen || show.theatre.screen
        } : null
      });

      // Group by date and theatre
      if (!theatresByDate[date]) {
        theatresByDate[date] = [];
      }

      const tObj = show.theatre;
      if (tObj && tObj.isActive !== false) {
        const tIdStr = tObj._id.toString();
        const screenName = show.screen || tObj.screen || 'Screen 1';

        let tGroup = theatresByDate[date].find(
          g => g._id.toString() === tIdStr && g.screen === screenName
        );

        if (!tGroup) {
          tGroup = {
            _id: tObj._id,
            name: tObj.name,
            location: tObj.location,
            address: tObj.address,
            city: tObj.city,
            state: tObj.state,
            screen: screenName,
            totalSeats: tObj.totalSeats || 98,
            shows: []
          };
          theatresByDate[date].push(tGroup);
        }

        tGroup.shows.push({
          showId: show._id,
          time: show.showDateTime,
          showPrice: show.showPrice,
          occupiedSeatsCount: Object.keys(show.occupiedSeats || {}).length,
          screen: screenName
        });
      }
    });

    res.json({ success: true, movie, dateTime, theatresByDate });
  } catch (error) {
    console.error("Error fetching single show:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to get shows filtered by movie and date with resolved theatres
export const getShowsByMovieAndDate = async (req, res) => {
  try {
    const { movieId, date } = req.params;
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);

    const shows = await Show.find({
      movie: movieId,
      showDateTime: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate('theatre')
      .sort({ showDateTime: 1 });

    const theatresMap = new Map();
    shows.forEach(show => {
      const t = show.theatre;
      if (!t || t.isActive === false) return;
      const key = `${t._id.toString()}_${show.screen || t.screen || 'Screen 1'}`;
      if (!theatresMap.has(key)) {
        theatresMap.set(key, {
          _id: t._id,
          name: t.name,
          location: t.location,
          address: t.address,
          city: t.city,
          state: t.state,
          screen: show.screen || t.screen || 'Screen 1',
          totalSeats: t.totalSeats || 98,
          shows: []
        });
      }
      theatresMap.get(key).shows.push({
        showId: show._id,
        time: show.showDateTime,
        showPrice: show.showPrice,
        occupiedSeatsCount: Object.keys(show.occupiedSeats || {}).length,
        screen: show.screen || t.screen || 'Screen 1'
      });
    });

    res.json({
      success: true,
      theatres: Array.from(theatresMap.values())
    });
  } catch (err) {
    console.error("Error fetching shows by date:", err.message);
    res.json({ success: false, message: err.message });
  }
};
