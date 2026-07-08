import { useQuery } from '@tanstack/react-query';
import { dutyApi } from '../../api/dutyApi';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import { formatDate, formatTime, formatDateTime } from '../../utils/formatDate';
import { useAuth } from '../../context/AuthContext';
import type { Duty } from '../../types';

const dutyMessages: Record<Duty['status'], string> = {
  scheduled: 'Waiting for cafe owner to start your duty.',
  started: 'Your duty is currently active.',
  completed: 'Your duty has been completed.',
  missed: 'This duty was marked as missed. Contact your Admin.',
  cancelled: 'This duty was cancelled.',
};

export function GmDashboardPage() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['gm-dashboard'],
    queryFn: () => dutyApi.getDashboard().then((r) => r.data.data),
    refetchInterval: 30000,
  });

  if (isLoading) return <LoadingState message="Loading your dashboard..." />;

  const todayDuty = data?.today_duty as Duty | null;
  const history = (data?.history ?? []) as Duty[];
  const activeTables = data?.active_tables ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Welcome, {user?.name?.split(' ')[0]}!</h2>
        <p className="text-sm text-bgk-textMuted">Here's your operational overview</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Active Tables" value={activeTables} icon={<TableIcon />} accentColor="bg-blue-50" />
        <StatCard title="Shift Status" value={todayDuty?.status ?? 'No Duty'} icon={<ClockIcon />} />
        <StatCard title="Today's Duty" value={todayDuty ? formatDate(todayDuty.duty_date) : 'None Assigned'} icon={<CalIcon />} accentColor="bg-green-50" />
      </div>

      {/* Today's Duty Card */}
      {todayDuty ? (
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-bgk-text mb-2">Today's Duty</h3>
              <div className="space-y-1 text-sm text-bgk-textMuted">
                <p><span className="font-medium text-bgk-text">Location:</span> {todayDuty.cafe?.name}</p>
                <p><span className="font-medium text-bgk-text">Scheduled:</span> {formatTime(todayDuty.scheduled_start_time)} – {formatTime(todayDuty.scheduled_end_time)}</p>
                {todayDuty.actual_start_time && (
                  <p><span className="font-medium text-bgk-text">Started at:</span> {formatDateTime(todayDuty.actual_start_time)}</p>
                )}
                {todayDuty.actual_end_time && (
                  <p><span className="font-medium text-bgk-text">Ended at:</span> {formatDateTime(todayDuty.actual_end_time)}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              {(() => { const s = dutyStatusBadge(todayDuty.status); return <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>; })()}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-bgk-border">
            <p className="text-sm font-medium text-bgk-text">{dutyMessages[todayDuty.status]}</p>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="text-center py-8">
            <div className="text-4xl mb-3">📅</div>
            <p className="font-semibold text-bgk-text">No duty assigned for today</p>
            <p className="text-sm text-bgk-textMuted mt-1">Contact your admin if you believe this is a mistake.</p>
          </div>
        </Card>
      )}

      {/* Recent History */}
      {history.length > 0 && (
        <Card>
          <h3 className="font-bold text-bgk-text mb-3">Recent Duty History</h3>
          <div className="space-y-2">
            {history.slice(0, 5).map((d) => {
              const s = dutyStatusBadge(d.status);
              return (
                <div key={d.id} className="flex items-center justify-between py-2 border-b border-bgk-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-bgk-text">{formatDate(d.duty_date)}</p>
                    <p className="text-xs text-bgk-textMuted">{formatTime(d.scheduled_start_time)} – {formatTime(d.scheduled_end_time)}</p>
                  </div>
                  <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

function TableIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function ClockIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" strokeWidth="2"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3"/></svg>; }
function CalIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>; }
