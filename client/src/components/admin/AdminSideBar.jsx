import { assets } from '../../assets/assets';
import { LayoutDashboard, CalendarPlus, Film, Ticket, Building2 } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

const AdminSideBar = () => {
  const { user } = useAppContext();

  const displayName = user?.fullName || (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Admin') || 'Admin';
  const displayImage = user?.imageUrl || assets.profile;

  const adminNavlinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Add Shows', path: '/admin/add-shows', icon: CalendarPlus },
    { name: 'List Shows', path: '/admin/list-shows', icon: Film },
    { name: 'List Bookings', path: '/admin/list-bookings', icon: Ticket },
    { name: 'Add Theatres', path: '/admin/add-theatres', icon: Building2 },
  ];

  return (
    <div className='h-[calc(100vh-64px)] md:flex flex-col items-center pt-8 max-w-14 md:max-w-64 w-full border-r border-slate-200 text-sm bg-white'>
      <img
        className='h-10 md:h-14 w-10 md:w-14 rounded-full mx-auto object-cover border-2 border-indigo-100 shadow-xs'
        src={displayImage}
        alt="Admin profile"
      />
      <p className='mt-2.5 text-sm font-bold text-slate-800 max-md:hidden text-center truncate max-w-[190px] px-2' title={displayName}>
        {displayName}
      </p>
      <span className='max-md:hidden text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider mt-1'>
        Administrator
      </span>

      <div className='w-full mt-6 space-y-1 px-2'>
        {adminNavlinks.map((link, index) => (
          <NavLink
            key={index}
            to={link.path}
            end
            className={({ isActive }) =>
              `relative flex items-center max-md:justify-center gap-3 w-full py-2.5 px-3 md:px-4 rounded-xl text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 font-bold shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
              }`
            }
          >
            <link.icon className="w-4 h-4 flex-shrink-0" />
            <p className="max-md:hidden truncate">{link.name}</p>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default AdminSideBar;
