import { useEffect, useState } from 'react';
import Title from '../../components/admin/Title';
import Loading from '../../components/Loading';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import { Building2, MapPin, Armchair, PlusCircle, CheckCircle, XCircle, Trash2 } from 'lucide-react';

const AddTheatres = () => {
  const { axios, getToken, user } = useAppContext();

  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [screen, setScreen] = useState('Screen 1');
  const [totalSeats, setTotalSeats] = useState(80);
  const [isActive, setIsActive] = useState(true);

  const fetchTheatres = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const { data } = await axios.get('/api/theatre/all?includeAll=true', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setTheatres(data.theatres || []);
      }
    } catch (err) {
      console.error('Error fetching theatres:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) return toast.error('Please enter theatre name');
    if (!location.trim()) return toast.error('Please enter mall/area location');
    if (!address.trim()) return toast.error('Please enter full address');
    if (!city.trim()) return toast.error('Please enter city');
    if (!state.trim()) return toast.error('Please enter state');

    const seatsNum = Number(totalSeats);
    if (!seatsNum || seatsNum <= 0) {
      return toast.error('Total seats must be a valid positive number');
    }

    try {
      setSubmitting(true);
      const token = await getToken();
      const payload = {
        name: name.trim(),
        location: location.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        screen: screen.trim() || 'Screen 1',
        totalSeats: seatsNum,
        isActive
      };

      const { data } = await axios.post('/api/theatre/add', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.success) {
        toast.success(data.message || 'Theatre added successfully');
        // Reset form
        setName('');
        setLocation('');
        setAddress('');
        setCity('');
        setState('');
        setScreen('Screen 1');
        setTotalSeats(80);
        setIsActive(true);
        await fetchTheatres();
      } else {
        toast.error(data.message || 'Failed to add theatre');
      }
    } catch (err) {
      console.error('Add theatre error:', err);
      toast.error('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (theatre) => {
    try {
      const token = await getToken();
      const { data } = await axios.put(
        `/api/theatre/${theatre._id}`,
        { isActive: !theatre.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(`Theatre marked as ${!theatre.isActive ? 'Active' : 'Inactive'}`);
        await fetchTheatres();
      } else {
        toast.error(data.message || 'Failed to update theatre status');
      }
    } catch (err) {
      console.error('Toggle status error:', err);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const token = await getToken();
      const { data } = await axios.delete(`/api/theatre/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        toast.success(data.message || 'Theatre removed successfully');
        await fetchTheatres();
      } else {
        toast.error(data.message || 'Failed to delete theatre');
      }
    } catch (err) {
      console.error('Delete theatre error:', err);
      toast.error('Failed to delete theatre');
    }
  };

  useEffect(() => {
    if (user) {
      fetchTheatres();
    }
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <Title text1="Add" text2="Theatres" />

      {/* Add Theatre Form */}
      <div className="max-w-4xl bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Create New Theatre Venue</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Theatre Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Theatre Name <span className="text-indigo-600">*</span>
              </label>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
                <Building2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. PVR Cinemas, INOX"
                  className="bg-transparent outline-none text-xs sm:text-sm text-slate-800 w-full"
                />
              </div>
            </div>

            {/* Mall / Location */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Location / Mall <span className="text-indigo-600">*</span>
              </label>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
                <MapPin className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Central Mall, Icon Mall"
                  className="bg-transparent outline-none text-xs sm:text-sm text-slate-800 w-full"
                />
              </div>
            </div>

            {/* Full Address */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Full Address <span className="text-indigo-600">*</span>
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. MG Road, Beside Benz Circle, Patamata"
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                City <span className="text-indigo-600">*</span>
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Vijayawada, Hyderabad"
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            {/* State */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                State <span className="text-indigo-600">*</span>
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Andhra Pradesh, Telangana"
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            {/* Screen Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Screen Name / Number
              </label>
              <input
                type="text"
                value={screen}
                onChange={(e) => setScreen(e.target.value)}
                placeholder="e.g. Screen 1, Screen 2"
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />
            </div>

            {/* Total Seats */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Total Seats
              </label>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
                <Armchair className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <input
                  type="number"
                  min={1}
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(e.target.value)}
                  className="bg-transparent outline-none text-xs sm:text-sm text-slate-800 w-full"
                />
              </div>
            </div>

            {/* Active Status */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Status
              </label>
              <select
                value={isActive ? "true" : "false"}
                onChange={(e) => setIsActive(e.target.value === "true")}
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-xs sm:text-sm text-slate-800 w-full focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition cursor-pointer"
              >
                <option value="true">Active (Can accept new shows)</option>
                <option value="false">Inactive (Temporarily suspended)</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold text-sm transition active:scale-95 cursor-pointer shadow-sm shadow-indigo-200 disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{submitting ? 'Adding Theatre...' : 'Add Theatre'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Theatres List */}
      <div className="max-w-5xl">
        <h3 className="text-lg font-bold text-slate-900 mb-4">All Registered Theatres ({theatres.length})</h3>
        
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full border-collapse text-left text-sm text-nowrap">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 pl-6">Theatre Name</th>
                <th className="p-4">Location & City</th>
                <th className="p-4">Screen</th>
                <th className="p-4">Seats</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {theatres.length > 0 ? (
                theatres.map((t, idx) => (
                  <tr
                    key={t._id || idx}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="p-4 pl-6 font-bold text-slate-900">
                      {t.name}
                    </td>
                    <td className="p-4 text-slate-600">
                      <span className="font-semibold text-slate-800">{t.location}</span>
                      <span className="text-xs text-slate-400 block">{t.address}, {t.city}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-xs font-bold text-indigo-600">
                        {t.screen || 'Screen 1'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-700 font-medium">{t.totalSeats || 80}</td>
                    <td className="p-4">
                      {t.isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-semibold">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full font-semibold">
                          <XCircle className="w-3 h-3 text-rose-600" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="p-4 pr-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(t)}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer"
                        >
                          {t.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t._id, t.name)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition cursor-pointer"
                          title="Delete Theatre"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    No theatres found. Use the form above to add your first theatre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AddTheatres;
