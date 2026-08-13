import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Zap, Armchair, Heart, MapPin, Play, Ticket, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const HeroSection = () => {
  const navigate = useNavigate();
  const { shows, image_base_url } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
      window.scrollTo(0, 0);
    }
  };

  // Curate hero movies from available shows or high-res fallbacks
  const featuredList = (shows && shows.length > 0)
    ? shows.slice(0, 5)
    : [
        {
          _id: "devara",
          title: "Devara",
          genres: ["Action", "Drama"],
          runtime: 178,
          backdrop_path: "/backgroundImage.png",
          overview: "A courageous coastal warrior embarks on a dangerous journey into the treacherous world of sea trade."
        }
      ];

  const currentMovie = featuredList[currentSlide] || featuredList[0];

  const prevSlide = () => {
    setCurrentSlide(prev => (prev === 0 ? featuredList.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide(prev => (prev === featuredList.length - 1 ? 0 : prev + 1));
  };

  const movieBackdrop = currentMovie?.backdrop_path
    ? (currentMovie.backdrop_path.startsWith("http") || currentMovie.backdrop_path === "/backgroundImage.png"
        ? currentMovie.backdrop_path
        : (image_base_url + currentMovie.backdrop_path))
    : (currentMovie?.poster_path ? (image_base_url + currentMovie.poster_path) : "/backgroundImage.png");

  return (
    <div className='relative pt-24 sm:pt-28 pb-12 overflow-hidden bg-gradient-to-b from-indigo-50/60 via-purple-50/30 to-[#F8FAFC]'>
      {/* Subtle background glow */}
      <div className='absolute top-10 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none -z-10'></div>
      <div className='absolute top-20 right-10 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl pointer-events-none -z-10'></div>

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'>
          
          {/* Left Column: Headline, Search & Benefits matching Image 3 */}
          <div className='lg:col-span-6 space-y-6'>
            <div className='space-y-3'>
              <p className='text-xs font-bold tracking-widest text-slate-500 uppercase'>
                Experience Movies Like Never Before
              </p>

              <h1 className='text-4xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-[1.12]'>
                Your Next <br />
                <span className='text-indigo-600'>Movie Awaits</span>
              </h1>

              <p className='text-slate-500 text-sm sm:text-base leading-relaxed max-w-lg'>
                Book tickets instantly, explore nearby theatres, and enjoy the latest blockbusters – all in one place.
              </p>
            </div>

            {/* Hero Search Bar matching Image 3 */}
            <form
              onSubmit={handleSearch}
              className='bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-1.5 pl-4 sm:pl-5 flex items-center justify-between gap-3 rounded-full max-w-lg'
            >
              <div className='flex items-center gap-3 flex-1 min-w-0'>
                <Search className='w-4 h-4 sm:w-5 sm:h-5 text-slate-400 flex-shrink-0' />
                <input
                  type='text'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder='Search for movies, theatres or cities...'
                  className='w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none'
                />
              </div>
              <button
                type='submit'
                className='bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm px-5 sm:px-7 py-2.5 rounded-full transition shadow-sm cursor-pointer whitespace-nowrap active:scale-95'
              >
                Search
              </button>
            </form>

            {/* 4 Feature Badges matching Image 3 */}
            <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-xl'>
              {/* Easy Booking */}
              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-full bg-rose-100/80 text-rose-500 flex items-center justify-center flex-shrink-0 shadow-xs'>
                  <Zap className='w-4 h-4 fill-rose-500' />
                </div>
                <div className='text-left'>
                  <p className='text-xs font-bold text-slate-800 leading-tight'>Easy</p>
                  <p className='text-[11px] text-slate-500'>Booking</p>
                </div>
              </div>

              {/* Best Seats */}
              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-full bg-sky-100/80 text-sky-500 flex items-center justify-center flex-shrink-0 shadow-xs'>
                  <Armchair className='w-4 h-4' />
                </div>
                <div className='text-left'>
                  <p className='text-xs font-bold text-slate-800 leading-tight'>Best</p>
                  <p className='text-[11px] text-slate-500'>Seats</p>
                </div>
              </div>

              {/* Favourite Movies */}
              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center flex-shrink-0 shadow-xs'>
                  <Heart className='w-4 h-4 fill-emerald-600' />
                </div>
                <div className='text-left'>
                  <p className='text-xs font-bold text-slate-800 leading-tight'>Top</p>
                  <p className='text-[11px] text-slate-500'>Favourites</p>
                </div>
              </div>

              {/* Nearby Theatres */}
              <div className='flex items-center gap-2.5'>
                <div className='w-9 h-9 rounded-full bg-indigo-100/80 text-indigo-600 flex items-center justify-center flex-shrink-0 shadow-xs'>
                  <MapPin className='w-4 h-4' />
                </div>
                <div className='text-left'>
                  <p className='text-xs font-bold text-slate-800 leading-tight'>Nearby</p>
                  <p className='text-[11px] text-slate-500'>Theatres</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Featured Banner Carousel matching Image 3 */}
          <div className='lg:col-span-6'>
            <div className='relative rounded-3xl overflow-hidden shadow-xl border border-slate-800/10 min-h-[380px] sm:min-h-[420px] flex items-end bg-slate-950 group'>
              {/* Background Image */}
              <img
                src={movieBackdrop}
                alt={currentMovie?.title || "Featured movie"}
                className='absolute inset-0 w-full h-full object-cover object-center transform scale-100 transition-all duration-700'
              />

              {/* Cinematic Vignette Overlay */}
              <div className='absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent'></div>
              <div className='absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-transparent'></div>

              {/* Content on bottom matching Image 3 */}
              <div className='relative z-10 p-6 sm:p-8 w-full space-y-4'>
                <span className='inline-block text-[11px] font-bold tracking-widest text-slate-300 uppercase'>
                  Now In Theatres
                </span>

                <h2 className='text-3xl sm:text-4xl font-extrabold text-white tracking-tight italic drop-shadow-md'>
                  {currentMovie?.title || "Devara"}
                </h2>

                <p className='text-xs sm:text-sm text-slate-300 font-medium flex items-center gap-2'>
                  <span>
                    {(currentMovie?.genres || ["Action", "Drama"])
                      .slice(0, 3)
                      .map(g => (typeof g === 'object' ? g.name : g))
                      .join(" | ")}
                  </span>
                  <span>•</span>
                  <span>Telugu</span>
                  <span>•</span>
                  <span>{currentMovie?.runtime ? `${Math.floor(currentMovie.runtime / 60)}h ${currentMovie.runtime % 60}m` : "2h 58m"}</span>
                </p>

                {/* Hero Action Buttons & Controls matching Image 3 */}
                <div className='flex flex-wrap items-center justify-between gap-4 pt-2'>
                  <div className='flex items-center gap-3'>
                    <button
                      onClick={() => {
                        navigate(`/movies/${currentMovie._id}`);
                        window.scrollTo(0, 0);
                      }}
                      className='bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md shadow-rose-500/30 flex items-center gap-2 transition active:scale-95 cursor-pointer'
                    >
                      <Ticket className='w-4 h-4' />
                      <span>Book Tickets</span>
                    </button>

                    <button
                      onClick={() => {
                        const q = encodeURIComponent(`${currentMovie?.title || 'movie'} trailer`);
                        window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank');
                      }}
                      className='bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/25 font-semibold text-xs sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl flex items-center gap-2 transition active:scale-95 cursor-pointer'
                    >
                      <Play className='w-3.5 h-3.5 fill-white' />
                      <span>Watch Trailer</span>
                    </button>
                  </div>

                  {/* Carousel Controls matching Image 3 */}
                  <div className='flex items-center gap-3'>
                    {/* Dots */}
                    <div className='flex items-center gap-1.5'>
                      {featuredList.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentSlide(idx)}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            currentSlide === idx ? 'w-5 bg-rose-500' : 'w-2 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Nav Arrows */}
                    <div className='flex items-center gap-1.5'>
                      <button
                        onClick={prevSlide}
                        className='w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow transition active:scale-90 cursor-pointer'
                      >
                        <ChevronLeft className='w-4 h-4' />
                      </button>
                      <button
                        onClick={nextSlide}
                        className='w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow transition active:scale-90 cursor-pointer'
                      >
                        <ChevronRight className='w-4 h-4' />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HeroSection;
