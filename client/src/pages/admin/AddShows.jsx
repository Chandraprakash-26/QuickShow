import { useEffect, useState } from 'react';
import Loading from '../../components/Loading';
import Title from '../../components/admin/Title';
import { Check, Trash2, Star, Building2, Calendar } from 'lucide-react';
import { kConverter } from '../../lib/kConverter';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const AddShows = () => {
  const { axios, getToken, user, image_base_url, currency, fetchShows } = useAppContext();

  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedTheatre, setSelectedTheatre] = useState('');
  const [selectedScreen, setSelectedScreen] = useState('Screen 1');
  const [dateTimeSelection, setDateTimeSelection] = useState({});
  const [dateTimeInput, setDateTimeInput] = useState("");
  const [showPrice, setShowPrice] = useState("");
  const [addingShow, setAddingShow] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const token = await getToken();
      const [moviesRes, theatresRes] = await Promise.all([
        axios.get('/api/show/now-playing', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/theatre/all')
      ]);

      if (moviesRes.data.success) {
        setNowPlayingMovies(moviesRes.data.movies || []);
      }

      if (theatresRes.data.success && theatresRes.data.theatres?.length > 0) {
        setTheatres(theatresRes.data.theatres);
        setSelectedTheatre(theatresRes.data.theatres[0]._id);
        setSelectedScreen(theatresRes.data.theatres[0].screen || 'Screen 1');
      }
    } catch (error) {
      console.error('Error fetching data in AddShows:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleTheatreChange = (theatreId) => {
    setSelectedTheatre(theatreId);
    const chosen = theatres.find(t => t._id === theatreId);
    if (chosen) {
      setSelectedScreen(chosen.screen || 'Screen 1');
    }
  };

  const handleDateTimeAdd = () => {
    if (!dateTimeInput) return;
    const [date, time] = dateTimeInput.split("T");
    if (!date || !time) return;

    setDateTimeSelection((prev) => {
      const times = prev[date] || [];
      if (!times.includes(time)) {
        return { ...prev, [date]: [...times, time] };
      }
      return prev;
    });
    setDateTimeInput("");
  };

  const handleRemoveTime = (date, time) => {
    setDateTimeSelection((prev) => {
      const filteredTimes = (prev[date] || []).filter((t) => t !== time);
      if (filteredTimes.length === 0) {
        const { [date]: _, ...rest } = prev;
        return rest;
      }
      return {
        ...prev,
        [date]: filteredTimes,
      };
    });
  };

  const handleSubmit = async () => {
    try {
      if (!selectedMovie) {
        return toast.error('Please select a movie');
      }
      if (!selectedTheatre) {
        return toast.error('Please select a theatre');
      }
      if (Object.keys(dateTimeSelection).length === 0) {
        return toast.error('Please add at least one show date and time');
      }
      if (!showPrice || Number(showPrice) <= 0) {
        return toast.error('Please enter a valid show price');
      }

      setAddingShow(true);
      const showsInput = Object.entries(dateTimeSelection).map(([date, time]) => ({ date, time }));
      const payload = {
        movieId: selectedMovie,
        theatreId: selectedTheatre,
        screen: selectedScreen,
        showsInput,
        showPrice: Number(showPrice)
      };

      const token = await getToken();
      const { data } = await axios.post('/api/show/add', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.success) {
        toast.success(data.message || 'Shows added successfully');
        setSelectedMovie(null);
        setDateTimeSelection({});
        setShowPrice("");
        setDateTimeInput("");
        await fetchShows();
      } else {
        toast.error(data.message || 'Failed to add show');
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setAddingShow(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  if (loadingData) return <Loading />;

  return (
    <div className="space-y-8">
      <Title text1="Add" text2="Shows" />
      
      {/* 1. Select Movie */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-1">1. Select a Movie</h2>
        <p className="text-xs text-slate-500 mb-5">Choose which movie to schedule shows for</p>
        
        {nowPlayingMovies.length > 0 ? (
          <div className="overflow-x-auto pb-4 no-scrollbar">
            <div className="flex gap-4 w-max">
              {nowPlayingMovies.map((movie) => {
                const isSelected = selectedMovie === movie.id;
                return (
                  <div
                    key={movie.id}
                    className={`relative w-36 cursor-pointer rounded-2xl overflow-hidden border-2 transition-all duration-200 hover:-translate-y-1 bg-white shadow-xs ${
                      isSelected ? "border-indigo-600 ring-2 ring-indigo-200" : "border-slate-200 opacity-80 hover:opacity-100"
                    }`}
                    onClick={() => setSelectedMovie(movie.id)}
                  >
                    <div className="relative aspect-[2/3]">
                      <img
                        src={image_base_url + movie.poster_path}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="text-[11px] flex items-center justify-between p-1.5 bg-slate-950/80 backdrop-blur-xs w-full absolute bottom-0 left-0 text-white font-medium">
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          {movie.vote_average ? Number(movie.vote_average).toFixed(1) : "0.0"}
                        </span>
                        <span className="text-[10px] text-slate-300">{kConverter(movie.vote_count)}</span>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="absolute top-2 right-2 flex items-center justify-center bg-indigo-600 h-6 w-6 rounded-full shadow-md text-white">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}

                    <div className='p-2'>
                      <p className="font-bold text-xs truncate text-slate-900" title={movie.title}>{movie.title}</p>
                      <p className="text-slate-400 text-[10px] mt-0.5">{movie.release_date || "Coming soon"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className='text-sm text-slate-400 py-4'>No now playing movies found.</p>
        )}
      </div>

      {/* 2. Select Theatre & Screen */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs max-w-3xl space-y-6">
        <h2 className="text-lg font-bold text-slate-900">2. Configure Venue & Screen</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-indigo-600" /> Select Theatre
            </label>
            {theatres.length > 0 ? (
              <select
                value={selectedTheatre}
                onChange={(e) => handleTheatreChange(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition cursor-pointer"
              >
                {theatres.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.city}) — {t.screen}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-rose-500">
                No active theatres found. Please create a theatre first in "Add Theatres".
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Screen Name / Number
            </label>
            <input
              type="text"
              value={selectedScreen}
              onChange={(e) => setSelectedScreen(e.target.value)}
              placeholder="e.g. Screen 1"
              className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>
        </div>

        {/* 3. Ticket Price */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            3. Ticket Price
          </label>
          <div className="inline-flex items-center gap-2 border border-slate-200 bg-white px-4 py-2.5 rounded-xl focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
            <span className="text-slate-400 text-sm font-semibold">{currency}</span>
            <input
              min={1}
              type="number"
              value={showPrice}
              onChange={(e) => setShowPrice(e.target.value)}
              placeholder="e.g. 250"
              className="outline-none bg-transparent text-slate-900 text-sm w-36 font-semibold"
            />
          </div>
        </div>

        {/* 4. Date & Time Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-indigo-600" /> 4. Add Show Date & Time
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="datetime-local"
              value={dateTimeInput}
              onChange={(e) => setDateTimeInput(e.target.value)}
              className="border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={handleDateTimeAdd}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer active:scale-95 shadow-xs"
            >
              Add Time Slot
            </button>
          </div>
        </div>

        {/* Display Selected Times */}
        {Object.keys(dateTimeSelection).length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">Selected Timings Summary</h3>
            <ul className="space-y-3">
              {Object.entries(dateTimeSelection).map(([date, times]) => (
                <li key={date} className="border-b border-slate-200/60 pb-2 last:border-b-0">
                  <div className="font-bold text-xs text-indigo-600">{date}</div>
                  <div className="flex flex-wrap gap-2 mt-1.5 text-xs">
                    {times.map((time) => (
                      <div key={time} className="bg-white border border-slate-200 px-3 py-1 flex items-center gap-2 rounded-lg text-slate-800 font-semibold shadow-2xs">
                        <span>{time}</span>
                        <Trash2
                          onClick={() => handleRemoveTime(date, time)}
                          className="w-3.5 h-3.5 text-rose-500 hover:text-rose-700 cursor-pointer transition"
                        />
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            onClick={handleSubmit}
            disabled={addingShow || theatres.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl transition font-bold text-sm cursor-pointer active:scale-95 shadow-sm shadow-indigo-200 hover:shadow-md hover:shadow-indigo-300 disabled:opacity-50"
          >
            {addingShow ? "Adding Shows..." : "Publish Shows"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddShows;
