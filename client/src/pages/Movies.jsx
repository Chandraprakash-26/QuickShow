import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useAppContext } from '../context/AppContext';
import { Search, X, Film } from 'lucide-react';

const Movies = () => {
  const { shows } = useAppContext();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';

  const [search, setSearch] = useState(urlSearch);
  const [selectedGenre, setSelectedGenre] = useState('All');

  // Extract unique genres across shows
  const allGenres = useMemo(() => {
    const set = new Set();
    shows.forEach(show => {
      (show.genres || []).forEach(g => {
        const name = typeof g === 'object' ? g.name : g;
        if (name) set.add(name);
      });
    });
    return ['All', ...Array.from(set)];
  }, [shows]);

  const filteredMovies = useMemo(() => {
    return shows.filter(movie => {
      const matchesSearch = !search.trim() || 
        movie.title?.toLowerCase().includes(search.toLowerCase().trim());
      
      const matchesGenre = selectedGenre === 'All' || 
        (movie.genres || []).some(g => (typeof g === 'object' ? g.name : g) === selectedGenre);

      return matchesSearch && matchesGenre;
    });
  }, [shows, search, selectedGenre]);

  return (
    <div className='min-h-screen bg-[#F8FAFC] pt-28 pb-24'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        
        {/* Header & Search Bar */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8'>
          <div>
            <h1 className='text-3xl font-extrabold text-slate-900 tracking-tight'>
              Explore Movies
            </h1>
            <p className='text-xs sm:text-sm text-slate-500 mt-1'>
              Browse upcoming releases, filter by genre, and book your tickets in seconds.
            </p>
          </div>

          {/* Search Input matching Image 3 style */}
          <div className='relative max-w-sm w-full'>
            <Search className='absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search movies by title...'
              className='w-full bg-white border border-slate-200 shadow-xs rounded-full pl-10 pr-9 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition'
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className='absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer'
              >
                <X className='w-4 h-4' />
              </button>
            )}
          </div>
        </div>

        {/* Genre Filter Pills */}
        {allGenres.length > 2 && (
          <div className='flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar'>
            {allGenres.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition whitespace-nowrap shadow-xs ${
                  selectedGenre === genre
                    ? "bg-indigo-600 text-white shadow-indigo-200"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        )}

        {/* Movie Cards Grid */}
        {filteredMovies.length > 0 ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center'>
            {filteredMovies.map((movie) => (
              <MovieCard movie={movie} key={movie._id} />
            ))}
          </div>
        ) : (
          <div className='flex flex-col items-center justify-center py-20 text-center bg-white border border-slate-200 rounded-3xl max-w-lg mx-auto p-10 shadow-xs'>
            <div className='w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3'>
              <Film className='w-6 h-6' />
            </div>
            <h2 className='text-lg font-bold text-slate-900'>No Movies Found</h2>
            <p className='text-slate-500 text-xs sm:text-sm mt-1 max-w-sm'>
              {search ? `No movies matching "${search}" were found.` : "No movies are currently scheduled."}
            </p>
            {(search || selectedGenre !== 'All') && (
              <button
                onClick={() => { setSearch(''); setSelectedGenre('All'); }}
                className='mt-5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-sm shadow-indigo-100'
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Movies;
