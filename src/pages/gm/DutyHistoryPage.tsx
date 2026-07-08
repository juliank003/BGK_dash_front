import { useQuery } from '@tanstack/react-query';
import { dutyApi } from '../../api/dutyApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import { formatDate, formatTime, formatDateTime, formatDuration } from '../../utils/formatDate';
import type { Duty } from '../../types';

export function DutyHistoryPage() {
  const { data: duties, isLoading } = useQuery({
    queryKey: ['gm-history'],
    queryFn: () => dutyApi.getHistory().then((r) => r.data.data ?? []),
  });

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">My Duty History</h2>
        <p className="text-sm text-bgk-textMuted">Last 7 days</p>
      </div>

      {!duties || duties.length === 0 ? (
        <EmptyState title="No duty history" message="No duties found for the last 7 days." />
      ) : (
        <div className="space-y-3">
          {duties.map((d: Duty) => {
            const s = dutyStatusBadge(d.status);
            const durationMins = d.actual_start_time && d.actual_end_time
              ? Math.round((new Date(d.actual_end_time).getTime() - new Date(d.actual_start_time).getTime()) / 60000)
              : null;

            return (
              <Card key={d.id}>
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-bgk-text">{formatDate(d.duty_date)}</p>
                      <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>
                    </div>
                    <p className="text-sm text-bgk-textMuted">{d.cafe?.name}</p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mt-2">
                      <span className="text-bgk-textMuted">Scheduled</span>
                      <span className="text-bgk-text">{formatTime(d.scheduled_start_time)} – {formatTime(d.scheduled_end_time)}</span>
                      {d.actual_start_time && (
                        <>
                          <span className="text-bgk-textMuted">Started</span>
                          <span className="text-green-700">{formatDateTime(d.actual_start_time)}</span>
                        </>
                      )}
                      {d.actual_end_time && (
                        <>
                          <span className="text-bgk-textMuted">Ended</span>
                          <span className="text-green-700">{formatDateTime(d.actual_end_time)}</span>
                        </>
                      )}
                      {durationMins !== null && (
                        <>
                          <span className="text-bgk-textMuted">Duration</span>
                          <span className="text-bgk-text font-medium">{formatDuration(durationMins)}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
