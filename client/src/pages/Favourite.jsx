import MovieCard from '../components/MovieCard';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

const Favourite = () => {
  const { favoriteMovies } = useAppContext();
  const navigate = useNavigate();

  return (
    <div className='min-h-screen bg-[#F8FAFC] pt-28 pb-24'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-extrabold text-slate-900 tracking-tight'>
            Your Favourite Movies
          </h1>
          <p className='text-xs sm:text-sm text-slate-500 mt-1'>
            Keep track of the movies and blockbusters you've bookmarked.
          </p>
        </div>

        {favoriteMovies.length > 0 ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center'>
            {favoriteMovies.map((movie) => (
              <MovieCard movie={movie} key={movie._id} />
            ))}
          </div>
        ) : (
          <div className='flex flex-col items-center justify-center py-20 text-center bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto p-10 shadow-xs'>
            <div className='w-14 h-14 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-4'>
              <Heart className="w-7 h-7" />
            </div>
            <h2 className='text-xl font-bold text-slate-900'>No Favorites Yet</h2>
            <p className='text-slate-500 text-xs sm:text-sm mt-1 max-w-sm'>
              Explore movies and tap the heart icon on any movie page to save them here for quick access.
            </p>
            <button
              onClick={() => { navigate('/movies'); window.scrollTo(0, 0); }}
              className='mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-sm shadow-indigo-100 active:scale-95'
            >
              Explore Movies
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favourite;
