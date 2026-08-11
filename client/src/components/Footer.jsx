import { assets } from '../assets/assets';
import { Popcorn } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-28 w-full text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-100">
          {/* Brand info */}
          <div className="md:col-span-5 space-y-4">
            <Link to='/' className='flex items-center gap-2.5'>
              <div className='w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200'>
                <Popcorn className='w-4 h-4' />
              </div>
              <span className='text-xl font-extrabold text-slate-900 tracking-tight'>
                QuickShow
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
              Your premier movie ticket booking platform. Discover trending releases, find nearby theatres, book the best seats effortlessly, and enjoy the show.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <img src={assets.googlePlay} alt="Google Play" className="h-8 w-auto cursor-pointer hover:opacity-90 transition" />
              <img src={assets.appStore} alt="App Store" className="h-8 w-auto cursor-pointer hover:opacity-90 transition" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 sm:col-span-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Quick Links</h3>
            <ul className="text-xs sm:text-sm space-y-2.5">
              <li><Link to="/" className="hover:text-indigo-600 transition">Home</Link></li>
              <li><Link to="/movies" className="hover:text-indigo-600 transition">Movies</Link></li>
              <li><Link to="/favourite" className="hover:text-indigo-600 transition">Favourites</Link></li>
              <li><Link to="/my-bookings" className="hover:text-indigo-600 transition">My Bookings</Link></li>
            </ul>
          </div>

          {/* Contact info */}
          <div className="md:col-span-4 sm:col-span-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Customer Care</h3>
            <div className="text-xs sm:text-sm text-slate-500 space-y-2">
              <p>Email: support@quickshow.com</p>
              <p>Helpline: +91 1800 200 4567</p>
              <p>Timings: 9:00 AM – 11:00 PM (All days)</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} QuickShow. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-600 transition">Privacy Policy</a>
            <a href="#" className="hover:text-slate-600 transition">Terms of Service</a>
            <a href="#" className="hover:text-slate-600 transition">Contact Us</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
