import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '../../api/ownerApi';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import { formatDateTime, formatTime } from '../../utils/formatDate';
import { extractApiError } from '../../hooks/useApi';
import type { Duty } from '../../types';

interface OwnerDutyListProps {
  duties: Duty[];
  isLoading?: boolean;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  emptyMessage?: string;
}

type PendingAction = { type: 'start' | 'end'; duty: Duty } | null;

export function OwnerDutyList({ duties, isLoading, onSuccess, onError, emptyMessage = 'No GM duties scheduled for today.' }: OwnerDutyListProps) {
  const qc = useQueryClient();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const startMutation = useMutation({
    mutationFn: (dutyId: number) => ownerApi.startOwnerDuty(dutyId, { notes: 'Started by cafe owner' }),
    onSuccess: () => {
      refreshDutyData(qc);
      setPendingAction(null);
      onSuccess('Duty started successfully.');
    },
    onError: (err) => onError(extractApiError(err)),
  });

  const endMutation = useMutation({
    mutationFn: (dutyId: number) => ownerApi.endOwnerDuty(dutyId, { notes: 'Ended by cafe owner' }),
    onSuccess: () => {
      refreshDutyData(qc);
      setPendingAction(null);
      onSuccess('Duty ended successfully.');
    },
    onError: (err) => onError(extractApiError(err)),
  });

  const isSubmitting = startMutation.isPending || endMutation.isPending;

  const columns = [
    { key: 'gm', header: 'GM Name', render: (d: Duty) => d.user?.name ?? 'Unknown GM' },
    { key: 'cafe', header: 'Cafe', render: (d: Duty) => d.cafe?.name ?? 'Assigned cafe' },
    { key: 'scheduled', header: 'Scheduled Time', render: (d: Duty) => `${formatTime(d.scheduled_start_time)} - ${formatTime(d.scheduled_end_time)}` },
    { key: 'actual_start', header: 'Actual Start', render: (d: Duty) => d.actual_start_time ? formatDateTime(d.actual_start_time) : '-' },
    { key: 'actual_end', header: 'Actual End', render: (d: Duty) => d.actual_end_time ? formatDateTime(d.actual_end_time) : '-' },
    {
      key: 'status',
      header: 'Status',
      render: (d: Duty) => {
        const s = dutyStatusBadge(d.status);
        return <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (d: Duty) => <DutyAction duty={d} onAction={setPendingAction} isSubmitting={isSubmitting} />,
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={duties}
        isLoading={isLoading}
        keyExtractor={(d) => d.id}
        emptyMessage={emptyMessage}
      />

      <Modal
        isOpen={Boolean(pendingAction)}
        onClose={() => !isSubmitting && setPendingAction(null)}
        title={pendingAction?.type === 'start' ? 'Start Duty' : 'End Duty'}
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-bgk-text">
            {pendingAction?.type === 'start'
              ? 'Are you sure you want to start this Game Master duty?'
              : 'Are you sure you want to end this Game Master duty?'}
          </p>
          {pendingAction?.duty && (
            <div className="rounded-lg bg-bgk-mainBg border border-bgk-border p-3 text-sm">
              <p className="font-semibold text-bgk-text">{pendingAction.duty.user?.name ?? 'Unknown GM'}</p>
              <p className="text-bgk-textMuted">{pendingAction.duty.cafe?.name ?? 'Assigned cafe'}</p>
            </div>
          )}
          <div className="flex gap-3">
            <Button
              className="flex-1"
              variant={pendingAction?.type === 'end' ? 'danger' : 'primary'}
              isLoading={isSubmitting}
              onClick={() => {
                if (!pendingAction) return;
                if (pendingAction.type === 'start') startMutation.mutate(pendingAction.duty.id);
                else endMutation.mutate(pendingAction.duty.id);
              }}
            >
              Confirm
            </Button>
            <Button type="button" className="flex-1" variant="ghost" disabled={isSubmitting} onClick={() => setPendingAction(null)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function DutyAction({ duty, onAction, isSubmitting }: { duty: Duty; onAction: (action: PendingAction) => void; isSubmitting: boolean }) {
  if (duty.status === 'scheduled') {
    return <Button size="sm" onClick={() => onAction({ type: 'start', duty })} disabled={isSubmitting}>Start Duty</Button>;
  }
  if (duty.status === 'started') {
    return <Button size="sm" variant="danger" onClick={() => onAction({ type: 'end', duty })} disabled={isSubmitting}>End Duty</Button>;
  }

  const s = dutyStatusBadge(duty.status);
  return <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>;
}

function refreshDutyData(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['owner-dashboard'] });
  qc.invalidateQueries({ queryKey: ['owner-today-duties'] });
}
