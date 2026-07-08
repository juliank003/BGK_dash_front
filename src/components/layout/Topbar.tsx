import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';

const pageTitles: Record<string, string> = {
  '/admin/dashboard':       'Admin Dashboard',
  '/admin/game-masters':    'Game Masters',
  '/admin/duties':          'Duties',
  '/admin/duties/calendar': 'Duty Calendar',
  '/admin/tables':          'Active Tables',
  '/admin/board-games':     'Board Games',
  '/admin/reports':         'Reports & Analytics',
  '/admin/shift-logs':      'Shift Logs',
  '/admin/settings':        'System Settings',
  '/gm/dashboard':          'Game Master Dashboard',
  '/gm/today-duty':         "Today's Duty",
  '/gm/history':            'My Duty History',
  '/gm/tables':             'Tables',
};

export function Topbar() {
  const { user } = useAuth();
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? 'Board Game Knights';

  return (
    <header className="h-16 bg-white border-b border-bgk-border flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="text-lg font-bold text-bgk-text">{title}</h1>
      <div className="flex items-center gap-3">
        <Badge className={user?.role === 'admin' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}>
          {user?.role === 'admin' ? 'Admin' : 'Game Master'}
        </Badge>
        <span className="text-sm text-bgk-textMuted">{user?.name}</span>
      </div>
    </header>
  );
}
