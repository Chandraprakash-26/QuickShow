import { ArrowRight, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MovieCard from './MovieCard';
import { useAppContext } from '../context/AppContext';

const FeaturedSection = () => {
  const navigate = useNavigate();
  const { shows } = useAppContext();

  if (!shows || shows.length === 0) return null;

  return (
    <section className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
      {/* Header matching Image 3 */}
      <div className='flex items-center justify-between mb-8'>
        <h2 className='text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight'>
          Now Showing
        </h2>

        <button
          onClick={() => {
            navigate('/movies');
            window.scrollTo(0, 0);
          }}
          className='group flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition cursor-pointer'
        >
          <span>View All</span>
          <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition' />
        </button>
      </div>

      {/* Movie Cards Carousel/Grid matching Image 3 */}
      <div className='relative'>
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center'>
          {shows.slice(0, 6).map((show) => (
            <MovieCard key={show._id} movie={show} />
          ))}
        </div>

        {/* Scroll more arrow matching Image 3 */}
        {shows.length > 6 && (
          <div className='hidden xl:flex absolute -right-4 top-1/2 -translate-y-1/2'>
            <button
              onClick={() => {
                navigate('/movies');
                window.scrollTo(0, 0);
              }}
              className='w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 shadow-md flex items-center justify-center transition cursor-pointer'
            >
              <ChevronRight className='w-5 h-5' />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedSection;
