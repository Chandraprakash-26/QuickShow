import { Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import timeFormat from '../lib/timeFormat';
import { useAppContext } from '../context/AppContext';

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();
  const { image_base_url } = useAppContext();

  if (!movie) return null;

  const imageSrc = movie.poster_path 
    ? (image_base_url + movie.poster_path)
    : (movie.backdrop_path ? (image_base_url + movie.backdrop_path) : "");

  const genreList = (movie.genres || [])
    .slice(0, 2)
    .map(g => (typeof g === 'object' ? g.name : g))
    .filter(Boolean)
    .join(" • ");

  const lang = movie.original_language ? movie.original_language.toUpperCase() : "Telugu";
  const duration = movie.runtime ? timeFormat(movie.runtime) : "2h 15m";
  const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : "8.5";

  return (
    <div className='bg-white border border-slate-200/90 hover:border-indigo-300 rounded-2xl p-3 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between w-full max-w-[260px] group'>
      {/* Poster Image with Rating Badge matching Image 3 */}
      <div className='relative rounded-xl overflow-hidden aspect-[3/4] bg-slate-100'>
        <img
          onClick={() => {
            navigate(`/movies/${movie._id}`);
            window.scrollTo(0, 0);
          }}
          src={imageSrc}
          alt={movie.title || "Movie poster"}
          className='w-full h-full object-cover object-center cursor-pointer group-hover:scale-105 transition duration-500'
        />

        {/* Floating Rating Badge matching Image 3 */}
        <div className='absolute top-2.5 right-2.5 bg-slate-950/85 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-md'>
          <Star className='w-3 h-3 text-amber-400 fill-amber-400' />
          <span>{rating}</span>
        </div>
      </div>

      {/* Movie Details matching Image 3 */}
      <div className='pt-2.5 px-0.5 flex-1 flex flex-col justify-between'>
        <div>
          <h3
            onClick={() => {
              navigate(`/movies/${movie._id}`);
              window.scrollTo(0, 0);
            }}
            className='font-bold text-slate-900 text-base truncate cursor-pointer hover:text-indigo-600 transition'
            title={movie.title}
          >
            {movie.title}
          </h3>

          <p className='text-xs text-slate-500 mt-1 truncate'>
            {genreList || "Action"} • {lang} • {duration}
          </p>
        </div>

        {/* Full-width Book Tickets Button matching Image 3 */}
        <button
          onClick={() => {
            navigate(`/movies/${movie._id}`);
            window.scrollTo(0, 0);
          }}
          className='w-full mt-3 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm shadow-indigo-100 hover:shadow-md hover:shadow-indigo-200 cursor-pointer active:scale-95 block text-center'
        >
          Book Tickets
        </button>
      </div>
    </div>
  );
};

export default MovieCard;
