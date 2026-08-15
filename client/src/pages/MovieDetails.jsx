import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import { Heart, Play, Star, Calendar, Clock } from 'lucide-react';
import timeFormat from '../lib/timeFormat';
import DateSelect from '../components/DateSelect';
import MovieCard from '../components/MovieCard';
import Loading from '../components/Loading';
import TheatresSection from '../components/TheatresSection';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const MovieDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [theatreLoading, setTheatreLoading] = useState(false);
  const { shows, axios, getToken, user, fetchFavoriteMovies, favoriteMovies, image_base_url } = useAppContext();

  const getShow = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/show/${id}`);
      if (data.success && data.movie) {
        setShow(data);
        const availableDates = Object.keys(data.dateTime || {});
        if (availableDates.length > 0) {
          setSelectedDate(prev => (prev && availableDates.includes(prev) ? prev : availableDates[0]));
        }
      } else {
        setShow(null);
      }
    } catch (error) {
      console.error("Error fetching show:", error);
      setShow(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (newDate) => {
    if (newDate === selectedDate) return;
    setTheatreLoading(true);
    setSelectedDate(newDate);
    setTimeout(() => {
      setTheatreLoading(false);
    }, 150);
  };

  const handleFavorite = async () => {
    try {
      if (!user) return toast.error("Please login to proceed");

      const token = await getToken();
      const { data } = await axios.post('/api/user/update-favorite', { movieId: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.success) {
        await fetchFavoriteMovies();
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Favorite error:", error);
      toast.error("Failed to update favorites");
    }
  };

  const handleWatchTrailer = () => {
    if (show?.movie?.title) {
      const query = encodeURIComponent(`${show.movie.title} official trailer`);
      window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
    }
  };

  useEffect(() => {
    getShow();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return <Loading />;

  if (!show || !show.movie) {
    return (
      <div className='flex flex-col items-center justify-center min-h-[70vh] gap-4'>
        <h1 className='text-2xl font-bold text-slate-900'>Movie not found</h1>
        <button
          onClick={() => navigate('/movies')}
          className='px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm transition'
        >
          Browse Movies
        </button>
      </div>
    );
  }

  const isFav = favoriteMovies.some(movie => movie._id === id || movie.id === Number(id));
  const genresList = (show.movie.genres || [])
    .map(genre => (typeof genre === 'object' ? genre.name : genre))
    .filter(Boolean)
    .join(", ");
  const releaseYear = show.movie.release_date ? show.movie.release_date.split("-")[0] : "N/A";
  const posterUrl = show.movie.poster_path ? (image_base_url + show.movie.poster_path) : "";

  return (
    <div className='min-h-screen bg-[#F8FAFC] pt-24 pb-20'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        
        {/* Movie Hero Card */}
        <div className='bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xs flex flex-col md:flex-row gap-8 lg:gap-12 items-center md:items-start'>
          {posterUrl && (
            <div className='w-full sm:w-72 flex-shrink-0 aspect-[2/3] rounded-2xl overflow-hidden shadow-lg bg-slate-100'>
              <img
                src={posterUrl}
                alt={show.movie.title}
                className='w-full h-full object-cover object-center'
              />
            </div>
          )}

          <div className='flex-1 space-y-4'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-600 border border-indigo-100'>
                {show.movie.original_language ? show.movie.original_language.toUpperCase() : "CINEMA"}
              </span>
              <div className='flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold'>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{show.movie.vote_average ? Number(show.movie.vote_average).toFixed(1) : "8.5"} User Rating</span>
              </div>
            </div>

            <h1 className='text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight'>
              {show.movie.title}
            </h1>

            <div className='flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 font-medium'>
              <span className='flex items-center gap-1.5'>
                <Clock className='w-4 h-4 text-slate-400' />
                {timeFormat(show.movie.runtime)}
              </span>
              <span>•</span>
              <span>{genresList || "Action, Drama"}</span>
              <span>•</span>
              <span className='flex items-center gap-1.5'>
                <Calendar className='w-4 h-4 text-slate-400' />
                {releaseYear}
              </span>
            </div>

            <p className='text-slate-600 text-sm sm:text-base leading-relaxed pt-1 max-w-3xl'>
              {show.movie.overview}
            </p>

            {/* Action Buttons */}
            <div className='flex flex-wrap items-center gap-3 pt-3'>
              <a
                href="#theatresSection"
                className='px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition shadow-sm shadow-indigo-200 active:scale-95 cursor-pointer'
              >
                Book Tickets
              </a>

              <button
                onClick={handleWatchTrailer}
                className='flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-sm transition active:scale-95 cursor-pointer'
              >
                <Play className="w-4 h-4 fill-slate-800" />
                Watch Trailer
              </button>

              <button
                onClick={handleFavorite}
                title={isFav ? "Remove from Favorites" : "Add to Favorites"}
                className={`p-3 rounded-xl transition cursor-pointer active:scale-95 border ${
                  isFav
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-600'
                }`}
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Cast Section */}
        {show.movie.casts && show.movie.casts.length > 0 && (
          <div className='mt-12 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs'>
            <h2 className='text-xl font-bold text-slate-900 mb-6'>Top Cast</h2>
            <div className='overflow-x-auto no-scrollbar pb-2'>
              <div className='flex items-center gap-6 w-max'>
                {show.movie.casts.slice(0, 12).map((cast, index) => (
                  <div key={index} className='flex flex-col items-center text-center w-20'>
                    <img
                      src={cast.profile_path ? (image_base_url + cast.profile_path) : assets.profile}
                      alt={cast.name}
                      className='rounded-full h-16 w-16 object-cover bg-slate-100 border-2 border-slate-200 shadow-xs'
                    />
                    <p className='font-bold text-xs text-slate-800 mt-2 line-clamp-1' title={cast.name}>
                      {cast.name}
                    </p>
                    <p className='text-[10px] text-slate-400 line-clamp-1'>Actor</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Date Selector */}
        <DateSelect
          dateTime={show.dateTime}
          selectedDate={selectedDate}
          onSelectDate={handleDateChange}
        />

        {/* Theatres Section */}
        <TheatresSection
          theatres={show.theatresByDate?.[selectedDate] || []}
          selectedDate={selectedDate}
          movieId={id}
          loading={theatreLoading}
        />

        {/* You May Also Like */}
        <div className='mt-20'>
          <h2 className='text-2xl font-extrabold text-slate-900 tracking-tight mb-8'>
            You May Also Like
          </h2>
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center'>
            {shows.filter(m => m._id !== id).slice(0, 6).map((movie, index) => (
              <MovieCard key={index} movie={movie} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MovieDetails;
