import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Film, Armchair, ArrowRight } from 'lucide-react';

const TheatresSection = ({ theatres = [], selectedDate, movieId, loading = false }) => {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState('All');

  // Extract unique cities from available theatres
  const cities = ['All', ...Array.from(new Set(theatres.map(t => t.city).filter(Boolean)))];

  // Filter theatres by city
  const filteredTheatres = selectedCity === 'All'
    ? theatres
    : theatres.filter(t => t.city?.toLowerCase() === selectedCity.toLowerCase());

  const handleSelectSeats = (theatre) => {
    const firstShowId = theatre.shows?.[0]?.showId || '';
    navigate(`/movies/${movieId}/${selectedDate}?theatreId=${theatre._id}${firstShowId ? `&showId=${firstShowId}` : ''}`);
    window.scrollTo(0, 0);
  };

  const formattedDateString = selectedDate
    ? new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric"
      })
    : "";

  return (
    <div id="theatresSection" className="mt-14 pt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Nearby Theatres
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Running on <span className="text-indigo-600 font-semibold">{formattedDateString}</span>
          </p>
        </div>

        {/* City Filter Pills */}
        {cities.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3.5 py-1.5 text-xs rounded-full font-semibold transition cursor-pointer whitespace-nowrap ${
                  selectedCity === city
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(n => (
            <div
              key={n}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs animate-pulse flex items-center justify-between"
            >
              <div className="space-y-3 w-1/2">
                <div className="h-5 bg-slate-100 rounded w-1/2"></div>
                <div className="h-3 bg-slate-100 rounded w-2/3"></div>
                <div className="h-3 bg-slate-100 rounded w-1/3"></div>
              </div>
              <div className="h-10 bg-slate-100 rounded-xl w-32"></div>
            </div>
          ))}
        </div>
      ) : filteredTheatres.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-xl mx-auto my-6 shadow-xs">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Film className="w-7 h-7" />
          </div>
          <p className="text-lg font-bold text-slate-900">No Theatres Available</p>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            No theatres are currently scheduled for this movie on the selected date. Please choose another date above.
          </p>
        </div>
      ) : (
        /* Theatres List */
        <div className="space-y-4">
          {filteredTheatres.map(theatre => {
            const theatreKey = `${theatre._id}_${theatre.screen}`;

            return (
              <div
                key={theatreKey}
                className="bg-white border border-slate-200/90 hover:border-indigo-300 rounded-2xl p-5 md:p-6 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                {/* Theatre Details */}
                <div className="space-y-2">
                  <div className="flex items-center flex-wrap gap-2.5">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      {theatre.name}
                    </h3>
                    <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-0.5 rounded-full font-semibold">
                      {theatre.screen || "Screen 1"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                    <span>{theatre.location}, {theatre.address} • {theatre.city}</span>
                  </p>

                  <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                    <Armchair className="w-3.5 h-3.5 text-slate-400" />
                    <span>{theatre.totalSeats || 80} Seats Available</span>
                  </p>
                </div>

                {/* Dedicated Select Seats Button */}
                <div className="flex-shrink-0">
                  <button
                    onClick={() => handleSelectSeats(theatre)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm shadow-indigo-100 hover:shadow-md hover:shadow-indigo-200 cursor-pointer active:scale-95 whitespace-nowrap"
                  >
                    <span>Select Seats</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TheatresSection;
