import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { shiftLogBadge } from '../../utils/statusHelpers';
import { formatDateTime } from '../../utils/formatDate';
import type { ShiftLog } from '../../types';

export function ShiftLogsPage() {
  const [filters, setFilters] = useState({ result: '', date: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['shift-logs', filters],
    queryFn: () => adminApi.getShiftLogs(Object.fromEntries(Object.entries(filters).filter(([, v]) => v))).then((r) => r.data),
  });

  const logs = data?.data ?? [];

  const columns = [
    { key: 'created_at', header: 'Time', render: (l: ShiftLog) => formatDateTime(l.created_at) },
    { key: 'user', header: 'Game Master', render: (l: ShiftLog) => l.user?.name ?? '—' },
    { key: 'cafe', header: 'Cafe', render: (l: ShiftLog) => l.cafe?.name ?? '—' },
    {
      key: 'action', header: 'Action',
      render: (l: ShiftLog) => (
        <span className="capitalize text-sm font-medium text-bgk-text">{l.action.replace('_', ' ')}</span>
      ),
    },
    {
      key: 'result', header: 'Result',
      render: (l: ShiftLog) => {
        const s = shiftLogBadge(l.result);
        return <Badge className={`${s.bg} ${s.text} capitalize`}>{l.result}</Badge>;
      },
    },
    {
      key: 'failure_reason', header: 'Reason',
      render: (l: ShiftLog) => l.failure_reason ? (
        <span className="text-sm text-bgk-red">{l.failure_reason}</span>
      ) : '—',
    },
    { key: 'ip_address', header: 'IP', render: (l: ShiftLog) => l.ip_address ?? '—' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Shift Logs</h2>
        <p className="text-sm text-bgk-textMuted">All shift start/end attempts — {data?.meta?.total ?? 0} records</p>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border p-4 flex gap-4 flex-wrap">
        <div className="flex-1 min-w-32">
          <Select label="Result" value={filters.result} onChange={(e) => setFilters({ ...filters, result: e.target.value })} options={[{ value: 'success', label: 'Success' }, { value: 'failed', label: 'Failed' }]} placeholder="All results" />
        </div>
        <div className="flex-1 min-w-32">
          <Input label="Date" type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        </div>
        <div className="flex items-end">
          <Button variant="ghost" size="sm" onClick={() => setFilters({ result: '', date: '' })}>Clear</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={logs} isLoading={isLoading} keyExtractor={(l) => l.id} emptyMessage="No shift logs found." />
      </div>
    </div>
  );
}
