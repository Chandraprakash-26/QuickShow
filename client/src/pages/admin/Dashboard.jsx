import { TrendingUp, CircleDollarSign, PlayCircle, Users, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loading from '../../components/Loading';
import Title from '../../components/admin/Title';
import { dateFormat } from '../../lib/dateFormat';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { axios, getToken, user, image_base_url, currency } = useAppContext();

  const [dashboardData, setDashboardData] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeShows: [],
    totalUser: 0
  });
  const [loading, setLoading] = useState(true);

  const dashboardCards = [
    { title: "Total Bookings", value: dashboardData.totalBookings ?? 0, icon: TrendingUp },
    { title: "Total Revenue", value: `${currency} ${dashboardData.totalRevenue ?? 0}`, icon: CircleDollarSign },
    { title: "Active Shows", value: dashboardData.activeShows?.length ?? 0, icon: PlayCircle },
    { title: "Total Users", value: dashboardData.totalUser ?? 0, icon: Users }
  ];

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setDashboardData(data.dashboardData || {});
      } else {
        toast.error(data.message || "Failed to load dashboard data");
      }
    } catch (error) {
      console.error("Dashboard data fetch error:", error);
      toast.error(error.message || "Error fetching dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <Title text1="Admin" text2="Dashboard" />

      {/* Metric Cards matching Image 3 style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboardCards.map((card, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-5 bg-white border border-slate-200/90 rounded-2xl shadow-xs"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500">{card.title}</p>
              <p className="text-2xl font-black mt-1 text-slate-900">{card.value}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <card.icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Active Shows</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {dashboardData.activeShows && dashboardData.activeShows.length > 0 ? (
            dashboardData.activeShows.map((show) => {
              const movie = show.movie;
              const posterSrc = movie?.poster_path
                ? (image_base_url + movie.poster_path)
                : (movie?.backdrop_path ? (image_base_url + movie.backdrop_path) : "");

              return (
                <div
                  key={show._id}
                  className="rounded-2xl overflow-hidden bg-white border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between"
                >
                  {posterSrc ? (
                    <img src={posterSrc} alt={movie?.title || "Movie poster"} className="h-48 w-full object-cover bg-slate-100" />
                  ) : (
                    <div className="h-48 w-full bg-slate-100 flex items-center justify-center text-xs text-slate-400">No Image</div>
                  )}
                  <div className="p-3">
                    <p className="font-bold text-slate-900 text-sm truncate" title={movie?.title}>
                      {movie?.title || "Unknown Movie"}
                    </p>
                    <div className="flex items-center justify-between mt-1 text-xs">
                      <span className="font-semibold text-indigo-600">{currency} {show.showPrice}</span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {movie?.vote_average ? Number(movie.vote_average).toFixed(1) : "0.0"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-2 truncate">
                      {dateFormat(show.showDateTime)} {show.theatre?.name ? `• ${show.theatre.name}` : ""}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-slate-400 text-sm py-4 col-span-full">
              No active shows scheduled. Use "Add Shows" to schedule movies.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
