import { useEffect, useState } from 'react';
import Loading from '../../components/Loading';
import { dateFormat } from '../../lib/dateFormat';
import Title from '../../components/admin/Title';
import { useAppContext } from '../../context/AppContext';
import { CheckCircle2, Clock } from 'lucide-react';

const ListBookings = () => {
  const { axios, getToken, user, currency } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getBookings = async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/admin/all-bookings", {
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
      getBookings();
    }
  }, [user]);

  if (isLoading) return <Loading />;

  return (
    <div>
      <Title text1="List" text2="Bookings" />
      <div className="max-w-5xl mt-6 overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
        <table className="w-full border-collapse text-nowrap">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-left text-slate-600 text-xs font-bold uppercase tracking-wider">
              <th className="p-4 pl-6">User</th>
              <th className="p-4">Movie</th>
              <th className="p-4">Theatre / Screen</th>
              <th className="p-4">Show Time</th>
              <th className="p-4">Seats</th>
              <th className="p-4">Status</th>
              <th className="p-4 pr-6">Amount</th>
            </tr>
          </thead>
          <tbody className="text-xs sm:text-sm divide-y divide-slate-100">
            {bookings.length > 0 ? (
              bookings.map((item, index) => {
                const seatsString = Array.isArray(item.bookedSeats)
                  ? item.bookedSeats.join(", ")
                  : Object.values(item.bookedSeats || {}).join(", ");

                return (
                  <tr key={item._id || index} className="hover:bg-slate-50 transition">
                    <td className="p-4 pl-6 font-bold text-slate-900">{item.user?.name || item.user || "Customer"}</td>
                    <td className="p-4 font-semibold text-slate-800">{item.show?.movie?.title || "N/A"}</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{item.show?.theatre?.name || "Main Theatre"}</div>
                      <div className="text-xs text-slate-400">{item.show?.screen || "Screen 1"} {item.show?.theatre?.city ? `• ${item.show.theatre.city}` : ""}</div>
                    </td>
                    <td className="p-4 text-slate-600">{item.show?.showDateTime ? dateFormat(item.show.showDateTime) : "N/A"}</td>
                    <td className="p-4">
                      <span className='px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold'>
                        {seatsString || "N/A"}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.isPaid ? (
                        <span className='inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs font-semibold'>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Paid
                        </span>
                      ) : (
                        <span className='inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full text-xs font-semibold'>
                          <Clock className="w-3 h-3 text-amber-600" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="p-4 pr-6 font-black text-indigo-600">{currency} {item.amount}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  No bookings found in the system.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListBookings;
