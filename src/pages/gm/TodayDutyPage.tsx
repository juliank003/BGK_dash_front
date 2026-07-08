import { useQuery } from '@tanstack/react-query';
import { dutyApi } from '../../api/dutyApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatDate';
import type { Duty } from '../../types';

const dutyMessages: Record<Duty['status'], string> = {
  scheduled: 'Waiting for cafe owner to start your duty.',
  started: 'Your duty is currently active.',
  completed: 'Your duty has been completed.',
  missed: 'This duty was marked as missed. Contact your Admin.',
  cancelled: 'This duty was cancelled.',
};

export function TodayDutyPage() {
  const { data: duty, isLoading } = useQuery({
    queryKey: ['today-duty'],
    queryFn: () => dutyApi.getTodayDuty().then((r) => r.data.data),
  });

  if (isLoading) return <LoadingState message="Loading duty information..." />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Today's Duty</h2>
        <p className="text-sm text-bgk-textMuted">Your scheduled duty status for today.</p>
      </div>

      {!duty ? (
        <Card>
          <div className="text-center py-12">
            <h3 className="font-bold text-bgk-text text-lg">No duty assigned for today.</h3>
            <p className="text-bgk-textMuted mt-2 text-sm">Contact your Admin if you believe this is a mistake.</p>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="flex items-start justify-between mb-4">
            <h3 className="font-bold text-bgk-text">Duty Details</h3>
            {(() => {
              const s = dutyStatusBadge(duty.status);
              return <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>;
            })()}
          </div>

          <div className="space-y-2 text-sm">
            <InfoRow label="Date" value={formatDate(duty.duty_date)} />
            <InfoRow label="Cafe" value={duty.cafe?.name ?? 'Not assigned'} />
            <InfoRow label="Scheduled Time" value={`${formatTime(duty.scheduled_start_time)} - ${formatTime(duty.scheduled_end_time)}`} />
            <InfoRow label="Actual Start" value={duty.actual_start_time ? formatDateTime(duty.actual_start_time) : 'Not started'} />
            <InfoRow label="Actual End" value={duty.actual_end_time ? formatDateTime(duty.actual_end_time) : 'Not ended'} />
          </div>

          <div className="mt-5 rounded-lg border border-bgk-border bg-bgk-mainBg p-4">
            <p className="text-sm font-medium text-bgk-text">{dutyMessages[duty.status]}</p>
          </div>
        </Card>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-bgk-border last:border-0">
      <span className="text-bgk-textMuted">{label}</span>
      <span className="font-medium text-bgk-text text-right">{value}</span>
    </div>
  );
}
