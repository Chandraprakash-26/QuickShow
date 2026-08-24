import { useEffect, useState } from 'react';
import Loading from '../components/Loading';
import timeFormat from '../lib/timeFormat';
import { dateFormat } from '../lib/dateFormat';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Ticket, Film } from 'lucide-react';

const MyBookings = () => {
  const currency = import.meta.env.VITE_CURRENCY || '₹';
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { axios, getToken, user, image_base_url } = useAppContext();
  const navigate = useNavigate();

  const getMyBookings = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const { data } = await axios.get('/api/user/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      getMyBookings();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  if (isLoading) return <Loading />;

  return (
    <div className='min-h-screen bg-[#F8FAFC] pt-28 pb-24'>
      <div className='max-w-5xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-extrabold text-slate-900 tracking-tight'>
            My Bookings
          </h1>
          <p className='text-xs sm:text-sm text-slate-500 mt-1'>
            View and manage your active and past movie ticket reservations.
          </p>
        </div>

        {!user ? (
          <div className='bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-xs max-w-lg mx-auto'>
            <Ticket className='w-12 h-12 text-indigo-500 mx-auto mb-3' />
            <p className='text-lg font-bold text-slate-900'>Sign in Required</p>
            <p className='text-slate-500 text-xs sm:text-sm mt-1'>
              Please sign in with your QuickShow account to view your bookings.
            </p>
          </div>
        ) : bookings.length === 0 ? (
          <div className='bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-xs max-w-lg mx-auto'>
            <div className='w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4'>
              <Film className='w-7 h-7' />
            </div>
            <p className='text-xl font-bold text-slate-900'>No Bookings Found</p>
            <p className='text-xs sm:text-sm text-slate-500 mt-1 mb-6'>
              You haven't booked any movie tickets yet. Explore what's playing today!
            </p>
            <button
              onClick={() => { navigate('/movies'); window.scrollTo(0, 0); }}
              className='px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-sm shadow-indigo-100'
            >
              Explore Movies
            </button>
          </div>
        ) : (
          <div className='space-y-4'>
            {bookings.map((item, index) => {
              const movie = item.show?.movie;
              const posterSrc = movie?.poster_path 
                ? (image_base_url + movie.poster_path) 
                : (movie?.backdrop_path ? (image_base_url + movie.backdrop_path) : "");

              const seatsString = Array.isArray(item.bookedSeats)
                ? item.bookedSeats.join(", ")
                : Object.values(item.bookedSeats || {}).join(", ");

              return (
                <div
                  key={item._id || index}
                  className='bg-white border border-slate-200/90 hover:border-indigo-300 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col md:flex-row justify-between gap-6'
                >
                  <div className='flex flex-col sm:flex-row gap-5'>
                    {posterSrc && (
                      <div className='w-full sm:w-28 h-36 flex-shrink-0 rounded-2xl overflow-hidden shadow-xs bg-slate-100'>
                        <img
                          src={posterSrc}
                          alt={movie?.title || "Movie poster"}
                          className='w-full h-full object-cover'
                        />
                      </div>
                    )}

                    <div className='flex flex-col justify-between py-1 space-y-2'>
                      <div>
                        <h2 className='text-xl font-bold text-slate-900 tracking-tight'>
                          {movie?.title || "Movie Ticket"}
                        </h2>
                        <p className='text-xs text-slate-500 mt-0.5'>
                          {timeFormat(movie?.runtime)}
                        </p>
                        {item.show?.theatre && (
                          <p className='text-xs text-indigo-600 font-semibold mt-1.5 flex items-center gap-1'>
                            <MapPin className='w-3.5 h-3.5 text-indigo-500' />
                            <span>
                              {item.show.theatre.name} ({item.show.screen || 'Screen 1'}) • {item.show.theatre.city}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className='pt-2 text-xs text-slate-600'>
                        <p className='text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-0.5'>
                          Show Date & Timing
                        </p>
                        <p className='font-semibold text-slate-800'>
                          {item.show?.showDateTime ? dateFormat(item.show.showDateTime) : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='flex flex-col md:items-end justify-between pt-4 md:pt-0 border-t md:border-t-0 border-slate-100'>
                    <div className='flex flex-col md:items-end gap-1.5'>
                      <div>
                        {item.isPaid ? (
                          <span className='inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold'>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Paid Confirmed
                          </span>
                        ) : (
                          <span className='inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full text-xs font-semibold'>
                            <Clock className="w-3.5 h-3.5 text-amber-600" /> Payment Pending
                          </span>
                        )}
                      </div>
                      <p className='text-2xl font-black text-indigo-600 mt-1'>
                        {currency}{item.amount}
                      </p>
                    </div>

                    <div className='mt-3 md:text-right text-xs text-slate-500 space-y-1'>
                      <p>
                        Seats: <span className='font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md font-mono'>{seatsString || "N/A"}</span>
                      </p>
                      <p>
                        Total Seats: <span className='font-semibold text-slate-900'>{item.bookedSeats?.length || 0}</span>
                      </p>

                      {!item.isPaid && item.paymentLink && (
                        <a
                          href={item.paymentLink}
                          className='inline-block mt-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 text-xs rounded-xl font-semibold transition cursor-pointer shadow-sm'
                        >
                          Complete Payment
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
