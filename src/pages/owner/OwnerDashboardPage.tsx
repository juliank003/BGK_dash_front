import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ownerApi } from '../../api/ownerApi';
import { Card, StatCard } from '../../components/ui/Card';
import { LoadingState } from '../../components/ui/LoadingState';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { formatMoney } from '../../utils/formatMoney';
import { OwnerDutyList } from './OwnerDutyList';
import { OwnerCafeSelector } from './OwnerCafeSelector';
import type { Duty, TopGame } from '../../types';

export function OwnerDashboardPage() {
  const { toasts, toast, removeToast } = useToast();
  const [cafeId, setCafeId] = useState('');
  const params = cafeId ? { cafe_id: cafeId } : undefined;
  const { data, isLoading, isError } = useQuery({
    queryKey: ['owner-dashboard', cafeId],
    queryFn: () => ownerApi.getOwnerDashboard(params).then((r) => r.data.data),
    refetchInterval: 30000,
  });

  if (isLoading) return <LoadingState message="Loading owner dashboard..." />;

  const duties = ((data?.today_duties_list ?? data?.duties ?? []) as Duty[]);
  const topGame = formatTopGame(data?.top_game_today);

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Cafe Owner Dashboard</h2>
        <p className="text-sm text-bgk-textMuted">Today&apos;s operations and Game Master duty verification.</p>
      </div>

      <Card>
        <div className="max-w-sm">
          <OwnerCafeSelector value={cafeId} onChange={setCafeId} />
        </div>
        <p className="text-sm text-bgk-textMuted mt-3">
          Scope: <span className="font-medium text-bgk-text">{cafeId ? 'Selected cafe' : 'All my cafes'}</span>
        </p>
      </Card>

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-bgk-red">Unable to load dashboard data. Please try again.</p>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Today Revenue" value={formatMoney(data?.today_revenue)} icon={<MoneyIcon />} accentColor="bg-green-50" />
        <StatCard title="Monthly Revenue" value={formatMoney(data?.monthly_revenue)} icon={<ChartIcon />} accentColor="bg-blue-50" />
        <StatCard title="Active Tables" value={data?.active_tables ?? 0} icon={<TableIcon />} />
        <StatCard title="Players Today" value={data?.total_players_today ?? 0} icon={<UsersIcon />} accentColor="bg-purple-50" />
        <StatCard title="Today Duties" value={data?.today_duties ?? 0} icon={<CalendarIcon />} />
        <StatCard title="Started Duties" value={data?.started_duties ?? 0} icon={<ClockIcon />} accentColor="bg-blue-50" />
        <StatCard title="Completed Duties" value={data?.completed_duties ?? 0} icon={<CheckIcon />} accentColor="bg-purple-50" />
        <StatCard title="Missed Duties" value={data?.missed_duties ?? 0} icon={<AlertIcon />} accentColor="bg-red-50" />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-bgk-text">Top Game Today</h3>
            <p className="text-sm text-bgk-textMuted">{topGame}</p>
          </div>
        </div>
      </Card>

      <Card padding={false}>
        <div className="p-6 border-b border-bgk-border">
          <h3 className="font-bold text-bgk-text">Today&apos;s GM Duties</h3>
          <p className="text-sm text-bgk-textMuted">Start or end duties assigned to your cafe.</p>
        </div>
        <OwnerDutyList
          duties={duties}
          onSuccess={(message) => toast(message, 'success')}
          onError={(message) => toast(message, 'error')}
        />
      </Card>
    </div>
  );
}

function formatTopGame(game: string | TopGame | null | undefined) {
  if (!game) return 'No plays recorded yet';
  if (typeof game === 'string') return game;
  return `${game.name}${game.play_count ? ` (${game.play_count} plays)` : ''}`;
}

function MoneyIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-2.2 0-4 .9-4 2s1.8 2 4 2 4 .9 4 2-1.8 2-4 2m0-8V6m0 10v2"/></svg>; }
function ChartIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 19V5m4 14v-7m4 7V8m4 11v-4m4 4H4"/></svg>; }
function TableIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function UsersIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5-2.2M9 20H4v-2a3 3 0 015-2.2m8-5.8a3 3 0 11-6 0 3 3 0 016 0z"/></svg>; }
function CalendarIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3M5 11h14M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>; }
function ClockIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" strokeWidth="2"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3"/></svg>; }
function CheckIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>; }
function AlertIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v4m0 4h.01M10 3h4l8 16H2L10 3z"/></svg>; }
