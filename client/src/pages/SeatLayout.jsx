import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Loading from "../components/Loading";
import { ArrowRight, Clock, MapPin, Check } from "lucide-react";
import isoTimeFormat from "../lib/isoTimeFormat";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { useClerk } from "@clerk/react";

const SeatLayout = () => {
  const { id, date } = useParams();
  const [searchParams] = useSearchParams();
  const queryShowId = searchParams.get('showId');
  const queryTheatreId = searchParams.get('theatreId');

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const navigate = useNavigate();
  const { openSignIn } = useClerk();
  const { axios, getAuthHeaders, user, currency } = useAppContext();

  const getShow = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/show/${id}`);
      if (data.success && data.movie) {
        setShow(data);

        // Filter or select the showtimes for date
        if (data.dateTime && data.dateTime[date] && data.dateTime[date].length > 0) {
          let availableSlots = data.dateTime[date];

          // If theatreId was provided in query, prioritize showtimes at that theatre
          if (queryTheatreId) {
            const theatreSlots = availableSlots.filter(s => s.theatre?._id === queryTheatreId);
            if (theatreSlots.length > 0) {
              availableSlots = theatreSlots;
            }
          }

          const match = queryShowId
            ? availableSlots.find(s => s.showId === queryShowId)
            : availableSlots[0];

          setSelectedTime(match || availableSlots[0]);
        }
      } else {
        toast.error("Show details not found");
      }
    } catch (error) {
      console.error("Error fetching show in seat layout:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      return toast.error("Please select a show timing first");
    }
    if (occupiedSeats.includes(seatId)) {
      return toast.error('This seat is already booked');
    }
    if (!selectedSeats.includes(seatId) && selectedSeats.length >= 5) {
      return toast.error("You can only select up to 5 seats per booking");
    }

    setSelectedSeats(prev =>
      prev.includes(seatId) ? prev.filter(seat => seat !== seatId) : [...prev, seatId]
    );
  };

  // 7 circular seats per row (1 through 7)
  const renderRow = (row) => (
    <div key={row} className="flex items-center gap-2">
      <span className="w-4 text-center font-bold text-slate-500 text-xs sm:text-sm">{row}</span>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {[1, 2, 3, 4, 5, 6, 7].map(num => renderSeat(`${row}${num}`))}
      </div>
    </div>
  );

  const renderSeat = (seatId) => {
    const isSelected = selectedSeats.includes(seatId);
    const isOccupied = occupiedSeats.includes(seatId);

    return (
      <button
        key={seatId}
        type="button"
        disabled={isOccupied}
        onClick={() => handleSeatClick(seatId)}
        className={`h-7 w-7 sm:h-8 sm:w-8 text-[11px] sm:text-xs font-semibold rounded-full transition-all duration-150 flex items-center justify-center border ${
          isOccupied
            ? "bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed opacity-60"
            : isSelected
            ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-300 font-bold scale-105 cursor-pointer"
            : "bg-white border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/50 text-slate-700 cursor-pointer"
        }`}
        title={isOccupied ? `Seat ${seatId} (Booked)` : `Seat ${seatId}`}
      >
        {seatId.slice(1)}
      </button>
    );
  };

  const getOccupiedSeats = async () => {
    if (!selectedTime?.showId) return;
    try {
      const { data } = await axios.get(`/api/booking/seats/${selectedTime.showId}`);
      if (data.success) {
        setOccupiedSeats(data.occupiedSeats || []);
      }
    } catch (error) {
      console.error("Error fetching occupied seats:", error);
    }
  };

  const bookTickets = async () => {
    try {
      if (!user) {
        toast.error('Please login to proceed with booking');
        if (openSignIn) openSignIn();
        return;
      }

      if (!selectedTime) {
        return toast.error('Please select a show timing');
      }

      if (!selectedSeats.length) {
        return toast.error('Please select at least one seat');
      }

      setBookingLoading(true);
      const headers = getAuthHeaders ? await getAuthHeaders() : {};
      const { data } = await axios.post(
        '/api/booking/create',
        { 
          showId: selectedTime.showId, 
          selectedSeats,
          userId: user.id 
        },
        { headers }
      );

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.message || "Failed to create booking");
        setBookingLoading(false);
      }
    } catch (error) {
      console.error("Booking submission error:", error);
      toast.error(error.message || "An error occurred");
      setBookingLoading(false);
    }
  };

  useEffect(() => {
    getShow();
    window.scrollTo(0, 0);
  }, [id, date, queryShowId, queryTheatreId]);

  useEffect(() => {
    if (selectedTime) {
      setSelectedSeats([]);
      getOccupiedSeats();
    }
  }, [selectedTime]);

  if (loading) return <Loading />;

  if (!show || !show.dateTime || !show.dateTime[date]) {
    return (
      <div className='flex flex-col items-center justify-center min-h-[70vh] gap-4'>
        <h1 className='text-2xl font-bold text-slate-900'>No shows found for this date</h1>
        <button
          onClick={() => navigate(`/movies/${id}`)}
          className='px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium cursor-pointer shadow-sm transition'
        >
          Choose Another Date
        </button>
      </div>
    );
  }

  const currentPrice = selectedTime?.showPrice || 250;
  const totalPrice = currentPrice * selectedSeats.length;

  return (
    <div className='min-h-screen bg-[#F8FAFC] px-4 sm:px-6 md:px-12 lg:px-24 pt-28 pb-20'>
      {/* Breadcrumb / Top Info */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={() => navigate(`/movies/${id}`)}
            className="text-xs text-indigo-600 hover:underline font-semibold flex items-center gap-1 mb-1"
          >
            ← Back to {show.movie?.title || "Movie"}
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {show.movie?.title}
          </h1>
        </div>

        {selectedTime?.theatre && (
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-xs">
            <MapPin className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold text-slate-900">{selectedTime.theatre.name}</span>
            <span className="text-[11px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-semibold">
              {selectedTime.theatre.screen || "Screen 1"}
            </span>
          </div>
        )}
      </div>

      <div className='flex flex-col lg:flex-row gap-8'>
        {/* Left Column: Timings & Theatre Summary */}
        <div className='w-full lg:w-80 space-y-5 flex-shrink-0'>
          {/* Theatre Info Card */}
          {selectedTime?.theatre && (
            <div className='bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs'>
              <p className='text-[11px] uppercase tracking-wider text-indigo-600 font-bold'>Theatre Location</p>
              <h2 className='text-base font-bold text-slate-900 mt-1'>{selectedTime.theatre.name}</h2>
              <p className='text-xs text-slate-500 mt-1 flex items-center gap-1'>
                <MapPin className='w-3.5 h-3.5 text-slate-400 flex-shrink-0' />
                <span>{selectedTime.theatre.location}, {selectedTime.theatre.city}</span>
              </p>
            </div>
          )}

          {/* Show Timings */}
          <div className='bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs'>
            <div className="flex items-center justify-between mb-3">
              <p className='text-sm font-bold text-slate-900 flex items-center gap-1.5'>
                <Clock className="w-4 h-4 text-indigo-600" /> Available Timings
              </p>
              <span className="text-xs text-slate-400">
                {new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </span>
            </div>

            <div className='grid grid-cols-2 gap-2'>
              {show.dateTime[date].map((item) => {
                const isSelected = selectedTime?.showId === item.showId;
                return (
                  <button
                    key={item.showId}
                    type="button"
                    onClick={() => setSelectedTime(item)}
                    className={`flex flex-col items-center justify-center py-2.5 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    <span>{isoTimeFormat(item.time)}</span>
                    <span className={`text-[10px] mt-0.5 ${isSelected ? "text-indigo-100" : "text-slate-400"}`}>
                      {currency}{item.showPrice}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Order Summary & Checkout Card */}
          <div className='bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs'>
            <p className='text-sm font-bold text-slate-900 mb-3'>Booking Summary</p>

            <div className='space-y-2.5 text-xs text-slate-600'>
              <div className='flex justify-between items-center'>
                <span>Selected Seats</span>
                <span className='font-bold text-slate-900'>
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected'}
                </span>
              </div>

              <div className='flex justify-between items-center'>
                <span>Total Seats</span>
                <span className='font-bold text-slate-900'>{selectedSeats.length} / 5 max</span>
              </div>

              <div className='flex justify-between items-center'>
                <span>Price per Seat</span>
                <span className='font-medium text-slate-900'>{currency} {currentPrice}</span>
              </div>

              <div className='border-t border-slate-100 pt-3 flex justify-between items-center text-sm font-bold text-slate-900'>
                <span>Total Amount</span>
                <span className='text-lg font-extrabold text-indigo-600'>{currency} {totalPrice}</span>
              </div>
            </div>

            <button
              onClick={bookTickets}
              disabled={bookingLoading || selectedSeats.length === 0}
              className='w-full mt-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm transition shadow-sm shadow-indigo-200 flex items-center justify-center gap-2 cursor-pointer active:scale-95'
            >
              {bookingLoading ? (
                <span>Redirecting to Stripe...</span>
              ) : (
                <>
                  <span>Proceed to Pay</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Center / Right: Custom Seat Layout Container */}
        <div className='flex-1 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xs flex flex-col items-center overflow-hidden'>
          <h2 className='text-xl font-bold text-slate-900 mb-2'>Select Your Seats</h2>
          <p className='text-xs text-slate-400 mb-8'>Tap on any available seat to select</p>

          {/* Screen Representation */}
          <div className='w-full max-w-lg flex flex-col items-center mb-10'>
            <div className='w-full h-2.5 bg-gradient-to-r from-indigo-200 via-indigo-600 to-indigo-200 rounded-full shadow-sm opacity-80'></div>
            <p className='text-[11px] font-bold tracking-widest text-slate-400 mt-2 uppercase'>
              Screen This Way
            </p>
          </div>

          {/* Exact Auditorium Layout matching User Specification */}
          <div className="w-full overflow-x-auto no-scrollbar pb-4 flex flex-col items-center">
            <div className="min-w-max flex flex-col items-center">
              
              {/* Top Section (Centered): Rows A & B */}
              <div className="flex flex-col items-center gap-2 sm:gap-2.5 mb-6">
                {renderRow("A")}
                {renderRow("B")}
              </div>

              {/* Main Seating Bowl: 2 Columns with Central Aisle */}
              <div className="flex items-start justify-center gap-6 sm:gap-10 lg:gap-14">
                {/* Left Column: C & D, G & H, K & L */}
                <div className="flex flex-col gap-5 sm:gap-6">
                  {/* Tier 1: C & D */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("C")}
                    {renderRow("D")}
                  </div>

                  {/* Tier 2: G & H */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("G")}
                    {renderRow("H")}
                  </div>

                  {/* Tier 3: K & L */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("K")}
                    {renderRow("L")}
                  </div>
                </div>

                {/* Right Column: E & F, I & J, M & N */}
                <div className="flex flex-col gap-5 sm:gap-6">
                  {/* Tier 1: E & F */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("E")}
                    {renderRow("F")}
                  </div>

                  {/* Tier 2: I & J */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("I")}
                    {renderRow("J")}
                  </div>

                  {/* Tier 3: M & N */}
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    {renderRow("M")}
                    {renderRow("N")}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Legend */}
          <div className='flex flex-wrap items-center justify-center gap-6 mt-12 pt-6 border-t border-slate-100 text-xs font-semibold text-slate-600'>
            <div className='flex items-center gap-2'>
              <div className='h-5 w-5 bg-white border border-slate-300 rounded-full'></div>
              <span>Available</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='h-5 w-5 bg-indigo-600 rounded-full shadow-xs flex items-center justify-center text-white'>
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span className='text-indigo-600 font-bold'>Selected</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='h-5 w-5 bg-slate-200 border border-slate-200 rounded-full opacity-60'></div>
              <span className='text-slate-400'>Booked</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatLayout;
