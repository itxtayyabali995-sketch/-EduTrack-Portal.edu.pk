import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logoutUser } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-lg bg-indigo-600 text-white font-bold text-sm sm:text-base flex items-center justify-center shadow-sm">
            SM
          </div>
          <div className="truncate">
            <h1 className="text-sm sm:text-lg font-bold text-slate-900 leading-tight truncate">
              EduTrack Portal
            </h1>
            <p className="text-xs text-slate-500 hidden md:block">
              Student Management System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="text-right leading-tight">
            <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[90px] sm:max-w-[160px] truncate">
              {user?.fullName || user?.email}
            </p>
            <span
              className={`inline-block text-[10px] font-semibold uppercase px-1.5 sm:px-2 py-0.5 rounded-full mt-0.5 ${
                isAdmin
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {user?.role}
            </span>
          </div>

          <button
            onClick={logoutUser}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-red-50 hover:text-red-600 rounded-lg transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}