import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { StatCard } from '../../components/ui/Card';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatMoney } from '../../utils/formatMoney';

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard().then((r) => r.data.data!),
    refetchInterval: 30000,
  });

  if (isLoading) return <LoadingState message="Loading dashboard..." />;
  if (!data) return null;

  const cards = [
    { title: "Today's Revenue", value: formatMoney(data.today_revenue), icon: <CurrencyIcon />, accentColor: 'bg-yellow-50' },
    { title: 'Active Tables', value: data.active_tables, icon: <TableIcon />, accentColor: 'bg-blue-50' },
    { title: 'Total Players Today', value: data.total_players_today, icon: <UsersIcon />, accentColor: 'bg-green-50' },
    { title: 'Duties Today', value: data.duties_today, icon: <CalIcon />, accentColor: 'bg-yellow-50' },
    { title: 'Working GMs', value: data.working_gms, icon: <StarIcon />, accentColor: 'bg-blue-50' },
    { title: 'Late Duties', value: data.late_duties, icon: <AlertIcon />, accentColor: 'bg-red-50' },
    { title: 'Completed Duties', value: data.completed_duties, icon: <CheckIcon />, accentColor: 'bg-green-50' },
    { title: 'Top Game Today', value: data.top_game_today ?? 'N/A', icon: <DiceIcon />, accentColor: 'bg-yellow-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bgk-text mb-1">Overview</h2>
        <p className="text-sm text-bgk-textMuted">Real-time operations snapshot for today</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="bg-white rounded-xl border border-bgk-border p-6">
        <h3 className="font-bold text-bgk-text mb-3">Quick Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-lg bg-bgk-mainBg">
            <p className="text-2xl font-bold text-bgk-gold">{data.active_tables}</p>
            <p className="text-xs text-bgk-textMuted mt-1">Active Tables</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-bgk-mainBg">
            <p className="text-2xl font-bold text-blue-500">{data.working_gms}</p>
            <p className="text-xs text-bgk-textMuted mt-1">GMs on Shift</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-bgk-mainBg">
            <p className="text-2xl font-bold text-green-500">{data.completed_duties}</p>
            <p className="text-xs text-bgk-textMuted mt-1">Completed Duties</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-bgk-mainBg">
            <p className="text-2xl font-bold text-bgk-red">{data.late_duties}</p>
            <p className="text-xs text-bgk-textMuted mt-1">Missed Duties</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CurrencyIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function TableIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function UsersIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>; }
function CalIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>; }
function StarIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>; }
function AlertIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>; }
function CheckIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function DiceIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" strokeWidth="2"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg>; }
