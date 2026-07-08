import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableApi } from '../../api/tableApi';
import { boardGameApi } from '../../api/boardGameApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import { extractApiError } from '../../hooks/useApi';
import { formatDateTime, formatDuration } from '../../utils/formatDate';
import { formatMoney } from '../../utils/formatMoney';
import { tableStatusBadge } from '../../utils/statusHelpers';
import type { GamingTable } from '../../types';

const DEFAULT_CAFE_ID = 1;

export function TablesPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEndOpen, setIsEndOpen] = useState(false);
  const [endingTable, setEndingTable] = useState<GamingTable | null>(null);
  const [form, setForm] = useState({ table_number: '', players_count: 1, board_game_ids: [] as number[] });
  const [charge, setCharge] = useState('');
  const [filter, setFilter] = useState('');

  const { data: tablesData, isLoading } = useQuery({
    queryKey: ['tables', filter],
    queryFn: () => tableApi.getAll(filter ? { status: filter } : {}).then((r) => r.data),
    refetchInterval: 15000,
  });

  const { data: games } = useQuery({
    queryKey: ['board-games-active'],
    queryFn: () => boardGameApi.getAll({ status: 'active' }).then((r) => r.data.data ?? []),
  });

  const createMutation = useMutation({
    mutationFn: () => tableApi.create({ ...form, cafe_id: DEFAULT_CAFE_ID }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tables'] }); toast('Table opened.', 'success'); setIsCreateOpen(false); setForm({ table_number: '', players_count: 1, board_game_ids: [] }); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const endMutation = useMutation({
    mutationFn: ({ id, charge }: { id: number; charge: number }) => tableApi.end(id, charge),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tables'] }); toast('Table ended and revenue recorded.', 'success'); setIsEndOpen(false); setEndingTable(null); setCharge(''); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const tables = tablesData?.data ?? [];

  const toggleGame = (id: number) => {
    setForm((f) => ({
      ...f,
      board_game_ids: f.board_game_ids.includes(id) ? f.board_game_ids.filter((g) => g !== id) : [...f.board_game_ids, id],
    }));
  };

  const columns = [
    { key: 'table_number', header: 'Table #' },
    { key: 'players_count', header: 'Players' },
    { key: 'start_time', header: 'Started', render: (t: GamingTable) => formatDateTime(t.start_time) },
    { key: 'duration', header: 'Duration', render: (t: GamingTable) => formatDuration(t.duration_minutes) },
    { key: 'games', header: 'Games', render: (t: GamingTable) => t.board_games?.map((g) => g.name).join(', ') ?? '—' },
    { key: 'total_charge', header: 'Charge', render: (t: GamingTable) => t.status === 'ended' ? formatMoney(t.total_charge) : '—' },
    {
      key: 'status', header: 'Status',
      render: (t: GamingTable) => {
        const s = tableStatusBadge(t.status);
        return <Badge className={`${s.bg} ${s.text}`}>{s.label}</Badge>;
      },
    },
    {
      key: 'actions', header: 'Actions',
      render: (t: GamingTable) => t.status === 'active' ? (
        <Button size="sm" variant="danger" onClick={() => { setEndingTable(t); setIsEndOpen(true); }}>End Table</Button>
      ) : null,
    },
  ];

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Tables</h2>
          <p className="text-sm text-bgk-textMuted">{tables.filter((t) => t.status === 'active').length} active now</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ Open Table</Button>
      </div>

      <div className="flex gap-2">
        {['', 'active', 'ended'].map((s) => (
          <Button key={s} size="sm" variant={filter === s ? 'primary' : 'ghost'} onClick={() => setFilter(s)}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={tables} isLoading={isLoading} keyExtractor={(t) => t.id} emptyMessage="No tables found." />
      </div>

      {/* Create Table Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Open New Table">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Table Number" value={form.table_number} onChange={(e) => setForm({ ...form, table_number: e.target.value })} placeholder="e.g. T1, Table 5" required />
            <Input label="Players Count" type="number" min={1} value={form.players_count} onChange={(e) => setForm({ ...form, players_count: parseInt(e.target.value) })} required />
          </div>
          <div>
            <p className="text-sm font-medium text-bgk-text mb-2">Select Board Games</p>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-bgk-border rounded-lg p-2">
              {(games ?? []).map((g) => (
                <label key={g.id} className="flex items-center gap-2 text-sm cursor-pointer p-1 hover:bg-bgk-mainBg rounded">
                  <input type="checkbox" checked={form.board_game_ids.includes(g.id)} onChange={() => toggleGame(g.id)} className="rounded" />
                  {g.name}
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => createMutation.mutate()} isLoading={createMutation.isPending} disabled={!form.table_number || form.board_game_ids.length === 0}>
              Open Table
            </Button>
            <Button variant="ghost" className="flex-1" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* End Table Modal */}
      <Modal isOpen={isEndOpen} onClose={() => { setIsEndOpen(false); setEndingTable(null); }} title="End Table Session">
        {endingTable && (
          <div className="space-y-4">
            <Card className="bg-bgk-mainBg">
              <p className="text-sm"><strong>Table:</strong> {endingTable.table_number}</p>
              <p className="text-sm"><strong>Players:</strong> {endingTable.players_count}</p>
              <p className="text-sm"><strong>Started:</strong> {formatDateTime(endingTable.start_time)}</p>
              <p className="text-sm"><strong>Games:</strong> {endingTable.board_games?.map((g) => g.name).join(', ')}</p>
            </Card>
            <Input label="Total Charge (USD)" type="number" min={0} step="0.01" value={charge} onChange={(e) => setCharge(e.target.value)} placeholder="0.00" required />
            <div className="flex gap-3">
              <Button variant="danger" className="flex-1" isLoading={endMutation.isPending} onClick={() => endMutation.mutate({ id: endingTable.id, charge: parseFloat(charge) || 0 })}>
                End & Record Revenue
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => { setIsEndOpen(false); setEndingTable(null); }}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
