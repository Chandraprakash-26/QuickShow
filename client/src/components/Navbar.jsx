import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, TicketPlus, ShieldCheck, Menu, X, Popcorn } from 'lucide-react'
import { useClerk, UserButton, useUser } from '@clerk/react'
import { useAppContext } from '../context/AppContext'

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const { openSignIn } = useClerk();
  const { isAdmin } = useAppContext();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
      window.scrollTo(0, 0);
    }
  };

  return (
    <nav className='fixed top-0 left-0 z-[100] w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4'>
        {/* Left: Brand Logo matching Image 3 */}
        <Link to='/' className='flex items-center gap-2.5 flex-shrink-0'>
          <div className='w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200'>
            <Popcorn className='w-5 h-5' />
          </div>
          <span className='text-xl font-extrabold text-slate-900 tracking-tight'>
            QuickShow
          </span>
        </Link>

        {/* Center: Navigation Pills matching Image 3 */}
        <div className='hidden lg:flex items-center gap-1.5'>
          <Link
            to='/'
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
              location.pathname === '/'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
            }`}
          >
            Home
          </Link>
          <Link
            to='/movies'
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
              location.pathname === '/movies'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
            }`}
          >
            Movies
          </Link>
          <Link
            to='/favourite'
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
              location.pathname === '/favourite'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
            }`}
          >
            Favourites
          </Link>
          {user && (
            <Link
              to='/my-bookings'
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                location.pathname === '/my-bookings'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
              }`}
            >
              My Bookings
            </Link>
          )}
          {isAdmin && (
            <Link
              to='/admin'
              className='px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition flex items-center gap-1.5 ml-2'
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
            </Link>
          )}
        </div>

        {/* Right: Search, Location & Auth matching Image 3 */}
        <div className='flex items-center gap-3 sm:gap-4'>
          {/* Search Bar Input matching Image 3 */}
          <form onSubmit={handleSearchSubmit} className='relative hidden sm:block'>
            <Search className='w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2' />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search for movies, theatres...'
              className='w-48 md:w-64 pl-9 pr-4 py-2 bg-slate-100 hover:bg-slate-150 focus:bg-white text-xs text-slate-800 placeholder-slate-400 rounded-full border border-slate-200/80 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition'
            />
          </form>

          {/* Auth Button matching Image 3 */}
          {!user ? (
            <button
              onClick={openSignIn}
              className='bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm px-5 py-2 rounded-xl transition shadow-sm shadow-indigo-100 hover:shadow-md hover:shadow-indigo-200 active:scale-95 cursor-pointer whitespace-nowrap'
            >
              Sign In
            </button>
          ) : (
            <div className='flex items-center gap-3'>
              <UserButton afterSignOutUrl='/'>
                <UserButton.MenuItems>
                  <UserButton.Action
                    label="My Bookings"
                    labelIcon={<TicketPlus width={15} />}
                    onClick={() => navigate('/my-bookings')}
                  />
                  {isAdmin && (
                    <UserButton.Action
                      label="Admin Dashboard"
                      labelIcon={<ShieldCheck width={15} />}
                      onClick={() => navigate('/admin')}
                    />
                  )}
                </UserButton.MenuItems>
              </UserButton>
            </div>
          )}

          {/* Mobile menu hamburger */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className='lg:hidden text-slate-700 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-slate-100 transition'
          >
            {isOpen ? <X className='w-6 h-6' /> : <Menu className='w-6 h-6' />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className='lg:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 animate-in slide-in-from-top duration-200 shadow-md'>
          <form onSubmit={handleSearchSubmit} className='relative mb-3'>
            <Search className='w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2' />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search for movies, theatres...'
              className='w-full pl-9 pr-4 py-2 bg-slate-100 text-xs text-slate-800 placeholder-slate-400 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100'
            />
          </form>

          <Link
            onClick={() => setIsOpen(false)}
            to='/'
            className='block py-2 text-sm font-semibold text-slate-800 hover:text-indigo-600'
          >
            Home
          </Link>
          <Link
            onClick={() => setIsOpen(false)}
            to='/movies'
            className='block py-2 text-sm font-semibold text-slate-800 hover:text-indigo-600'
          >
            Movies
          </Link>
          <Link
            onClick={() => setIsOpen(false)}
            to='/favourite'
            className='block py-2 text-sm font-semibold text-slate-800 hover:text-indigo-600'
          >
            Favourites
          </Link>
          {user && (
            <Link
              onClick={() => setIsOpen(false)}
              to='/my-bookings'
              className='block py-2 text-sm font-semibold text-slate-800 hover:text-indigo-600'
            >
              My Bookings
            </Link>
          )}
          {isAdmin && (
            <Link
              onClick={() => setIsOpen(false)}
              to='/admin'
              className='block py-2 text-sm font-bold text-amber-600'
            >
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default NavBar;
