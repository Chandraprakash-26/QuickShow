import { useEffect, useState } from 'react';
import Loading from '../../components/Loading';
import { dateFormat } from '../../lib/dateFormat';
import Title from '../../components/admin/Title';
import { useAppContext } from '../../context/AppContext';

const ListShows = () => {
  const { axios, getToken, user, currency } = useAppContext();
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);

  const getShows = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/admin/all-shows", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setShows(data.shows || []);
      }
    } catch (err) {
      console.error("Error fetching admin shows:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      getShows();
    }
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div>
      <Title text1="List" text2="Shows" />
      <div className="max-w-5xl mt-6 overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
        <table className="w-full border-collapse text-nowrap">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-left text-slate-600 text-xs font-bold uppercase tracking-wider">
              <th className="p-4 pl-6">Movie Name</th>
              <th className="p-4">Theatre / Screen</th>
              <th className="p-4">Show Time</th>
              <th className="p-4">Price</th>
              <th className="p-4">Booked Seats</th>
              <th className="p-4 pr-6">Earnings</th>
            </tr>
          </thead>
          <tbody className="text-xs sm:text-sm divide-y divide-slate-100">
            {shows.length > 0 ? (
              shows.map((show, index) => {
                const bookedCount = Object.keys(show.occupiedSeats || {}).length;
                const price = show.showPrice || 0;
                const earnings = bookedCount * price;

                return (
                  <tr key={show._id || index} className="hover:bg-slate-50 transition">
                    <td className="p-4 pl-6 font-bold text-slate-900">{show.movie?.title || "Unknown Movie"}</td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{show.theatre?.name || "Main Theatre"}</div>
                      <div className="text-xs text-slate-400">{show.screen || "Screen 1"} {show.theatre?.city ? `• ${show.theatre.city}` : ""}</div>
                    </td>
                    <td className="p-4 text-slate-600">{dateFormat(show.showDateTime)}</td>
                    <td className="p-4 font-semibold text-slate-900">{currency} {price}</td>
                    <td className="p-4">
                      <span className='px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold'>
                        {bookedCount} seats
                      </span>
                    </td>
                    <td className="p-4 pr-6 font-bold text-emerald-600">{currency} {earnings}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-12 text-slate-400">
                  No shows currently listed. Use "Add Shows" to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListShows;
