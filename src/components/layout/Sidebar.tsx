import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const adminNav: NavItem[] = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: <GridIcon /> },
  { path: '/admin/game-masters', label: 'Game Masters', icon: <UsersIcon /> },
  { path: '/admin/cafe-owners', label: 'Cafe Owners', icon: <UsersIcon /> },
  { path: '/admin/duties', label: 'Duties', icon: <CalendarIcon /> },
  { path: '/admin/duties/calendar', label: 'Duty Calendar', icon: <CalendarDaysIcon /> },
  { path: '/admin/tables', label: 'Active Tables', icon: <TableIcon /> },
  { path: '/admin/board-games', label: 'Board Games', icon: <GameIcon /> },
  { path: '/admin/events', label: 'Events', icon: <CalendarDaysIcon /> },
  { path: '/admin/reports', label: 'Reports', icon: <ChartIcon /> },
  { path: '/admin/shift-logs', label: 'Shift Logs', icon: <ClockIcon /> },
  { path: '/admin/settings', label: 'Settings', icon: <SettingsIcon /> },
];

const gmNav: NavItem[] = [
  { path: '/gm/dashboard', label: 'Dashboard', icon: <GridIcon /> },
  { path: '/gm/today-duty', label: "Today's Duty", icon: <CalendarIcon /> },
  { path: '/gm/history', label: 'My History', icon: <ClockIcon /> },
  { path: '/gm/tables', label: 'Tables', icon: <TableIcon /> },
  { path: '/gm/events', label: 'My Events', icon: <CalendarDaysIcon /> },
];

const ownerNav: NavItem[] = [
  { path: '/owner/dashboard', label: 'Dashboard', icon: <GridIcon /> },
  { path: '/owner/duties', label: "Today's Duties", icon: <CalendarIcon /> },
  { path: '/owner/reports/daily', label: 'Daily Report', icon: <ChartIcon /> },
  { path: '/owner/reports/monthly', label: 'Monthly Report', icon: <CalendarDaysIcon /> },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user?.role === 'admin' ? adminNav : user?.role === 'cafe_owner' ? ownerNav : gmNav;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-bgk-navy flex flex-col h-screen sticky top-0 flex-shrink-0">
      {/* Logo */}
      <div className="p-6 border-b border-bgk-navyLight">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bgk-gold rounded-lg flex items-center justify-center">
            <span className="text-bgk-navy font-black text-lg">♞</span>
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">Board Game</p>
            <p className="font-bold text-bgk-gold text-sm leading-tight">Knights</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-bgk-gold text-bgk-navy font-semibold'
                  : 'text-bgk-cream hover:bg-bgk-navyLight'
              }`
            }
          >
            <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-bgk-navyLight">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-bgk-gold rounded-full flex items-center justify-center">
            <span className="text-bgk-navy font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-bgk-muted capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-bgk-cream hover:bg-bgk-navyLight rounded-lg transition-colors"
        >
          <LogoutIcon />
          Logout
        </button>
      </div>
    </div>
  );
}

function GridIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="1" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="1" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="1" strokeWidth="2"/></svg>; }
function UsersIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>; }
function CalendarIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>; }
function CalendarDaysIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/></svg>; }
function TableIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function GameIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function ChartIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>; }
function ClockIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><circle cx="12" cy="12" r="9" strokeWidth="2"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3"/></svg>; }
function SettingsIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3" strokeWidth="2"/></svg>; }
function LogoutIcon() { return <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>; }
