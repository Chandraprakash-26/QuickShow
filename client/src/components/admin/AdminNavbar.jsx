import { Link } from 'react-router-dom';
import { UserButton } from '@clerk/react';
import { Home, Popcorn } from 'lucide-react';

const AdminNavbar = () => {
  return (
    <div className='flex items-center justify-between px-6 md:px-10 h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs'>
      <Link to='/admin' className='flex items-center gap-2.5'>
        <div className='w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200'>
          <Popcorn className='w-4 h-4' />
        </div>
        <span className='text-lg font-extrabold text-slate-900 tracking-tight'>
          QuickShow <span className='text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full ml-1 border border-indigo-100'>Admin</span>
        </span>
      </Link>

      <div className='flex items-center gap-4'>
        <Link
          to='/'
          className='flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200 transition cursor-pointer'
        >
          <Home className="w-3.5 h-3.5" />
          <span>View Site</span>
        </Link>
        <UserButton />
      </div>
    </div>
  );
};

export default AdminNavbar;
