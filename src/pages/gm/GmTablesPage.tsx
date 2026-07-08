import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tableApi } from '../../api/tableApi';
import { boardGameApi } from '../../api/boardGameApi';
import { dutyApi } from '../../api/dutyApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { ToastContainer } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../hooks/useApi';
import { tableStatusBadge } from '../../utils/statusHelpers';
import { formatDateTime, formatDuration } from '../../utils/formatDate';
import { formatMoney } from '../../utils/formatMoney';
import type { GamingTable } from '../../types';

const toDateTimeLocalValue = (date = new Date()) => {
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const initialForm = () => ({
  table_number: '',
  start_time: toDateTimeLocalValue(),
  players_count: 1,
  board_game_ids: [] as number[],
  price_per_person_per_hour: '',
});

export function GmTablesPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const { toasts, toast, removeToast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isEndOpen, setIsEndOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<GamingTable | null>(null);
  const [endingTable, setEndingTable] = useState<GamingTable | null>(null);
  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState({
    table_number: '',
    players_count: 1,
    board_game_ids: [] as number[],
    price_per_person_per_hour: '',
  });
  const [charge, setCharge] = useState('');

  const { data: tables, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ['active-tables'],
    queryFn: () => tableApi.getActive().then((r) => r.data.data ?? []),
    refetchInterval: 15000,
  });

  const { data: todayDuty, isLoading: isDutyLoading } = useQuery({
    queryKey: ['today-duty'],
    queryFn: () => dutyApi.getTodayDuty().then((r) => r.data.data),
  });

  const { data: games } = useQuery({
    queryKey: ['board-games-active'],
    queryFn: () => boardGameApi.getAll({ status: 'active' }).then((r) => r.data.data ?? []),
  });

  const cafeId = user?.cafes?.[0]?.id ?? todayDuty?.cafe_id;

  const createMutation = useMutation({
    mutationFn: () => tableApi.create({
      table_number: form.table_number.trim(),
      start_time: new Date(form.start_time).toISOString(),
      players_count: form.players_count,
      board_game_ids: form.board_game_ids,
      price_per_person_per_hour: Number(form.price_per_person_per_hour),
      cafe_id: cafeId!,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['active-tables'] });
      qc.invalidateQueries({ queryKey: ['gm-dashboard'] });
      toast('Table created.', 'success');
      setIsCreateOpen(false);
      setForm(initialForm());
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const endMutation = useMutation({
    mutationFn: ({ id, charge }: { id: number; charge: number }) => tableApi.end(id, charge),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['active-tables'] });
      qc.invalidateQueries({ queryKey: ['gm-dashboard'] });
      toast('Table ended and revenue recorded.', 'success');
      setIsEndOpen(false);
      setEndingTable(null);
      setCharge('');
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const editMutation = useMutation({
    mutationFn: () => tableApi.update(editingTable!.id, {
      table_number: editForm.table_number.trim(),
      players_count: editForm.players_count,
      board_game_ids: editForm.board_game_ids,
      price_per_person_per_hour: editForm.price_per_person_per_hour === ''
        ? undefined
        : Number(editForm.price_per_person_per_hour),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['active-tables'] });
      qc.invalidateQueries({ queryKey: ['gm-dashboard'] });
      toast('Table updated.', 'success');
      setIsEditOpen(false);
      setEditingTable(null);
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => tableApi.cancel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['active-tables'] });
      qc.invalidateQueries({ queryKey: ['gm-dashboard'] });
      toast('Table cancelled.', 'success');
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const toggleGame = (id: number) => {
    setForm((current) => ({
      ...current,
      board_game_ids: current.board_game_ids.includes(id)
        ? current.board_game_ids.filter((gameId) => gameId !== id)
        : [...current.board_game_ids, id],
    }));
  };

  const toggleEditGame = (id: number) => {
    setEditForm((current) => ({
      ...current,
      board_game_ids: current.board_game_ids.includes(id)
        ? current.board_game_ids.filter((gameId) => gameId !== id)
        : [...current.board_game_ids, id],
    }));
  };

  const canCreateTable = Boolean(
    cafeId &&
    form.table_number.trim() &&
    form.start_time &&
    form.players_count > 0 &&
    form.board_game_ids.length > 0 &&
    Number(form.price_per_person_per_hour) >= 0
  );

  const openEndModal = (table: GamingTable) => {
    const elapsedMinutes = Math.max(0, Math.round((dataUpdatedAt - new Date(table.start_time).getTime()) / 60000));
    const calculatedCharge = table.price_per_person_per_hour === undefined || table.price_per_person_per_hour === null
      ? ''
      : ((elapsedMinutes / 60) * table.players_count * Number(table.price_per_person_per_hour)).toFixed(2);

    setEndingTable(table);
    setCharge(calculatedCharge);
    setIsEndOpen(true);
  };

  const openEditModal = (table: GamingTable) => {
    setEditingTable(table);
    setEditForm({
      table_number: table.table_number,
      players_count: table.players_count,
      board_game_ids: table.board_games?.map((game) => game.id) ?? [],
      price_per_person_per_hour: table.price_per_person_per_hour === undefined || table.price_per_person_per_hour === null
        ? ''
        : String(table.price_per_person_per_hour),
    });
    setIsEditOpen(true);
  };

  const canEditTable = Boolean(
    editForm.table_number.trim() &&
    editForm.players_count > 0 &&
    editForm.board_game_ids.length > 0 &&
    (editForm.price_per_person_per_hour === '' || Number(editForm.price_per_person_per_hour) >= 0)
  );

  if (isLoading || isDutyLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Active Tables</h2>
          <p className="text-sm text-bgk-textMuted">{tables?.length ?? 0} tables currently active</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} disabled={!cafeId}>
          + Create Table
        </Button>
      </div>

      {!cafeId && (
        <Card className="border-bgk-red bg-red-50">
          <p className="text-sm font-medium text-bgk-red">Your account is not assigned to a cafe, so you cannot create a table.</p>
        </Card>
      )}

      {!tables || tables.length === 0 ? (
        <EmptyState title="No active tables" message="No tables are currently in session." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t: GamingTable) => {
            const elapsed = Math.round((dataUpdatedAt - new Date(t.start_time).getTime()) / 60000);
            const s = tableStatusBadge(t.status);

            return (
              <Card key={t.id}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-bgk-text text-lg">Table {t.table_number}</p>
                    <Badge className={`${s.bg} ${s.text} mt-1`}>{s.label}</Badge>
                  </div>
                  <div className="w-12 h-12 bg-bgk-navy rounded-xl flex items-center justify-center">
                    <span className="text-bgk-gold font-bold text-sm">{t.players_count}P</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Started</span>
                    <span className="text-bgk-text">{formatDateTime(t.start_time)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Running</span>
                    <span className="text-bgk-gold font-semibold">{formatDuration(elapsed)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Games</span>
                    <span className="text-bgk-text text-right max-w-[160px] truncate">
                      {t.board_games?.map((g) => g.name).join(', ') ?? '-'}
                    </span>
                  </div>
                  {t.price_per_person_per_hour !== undefined && t.price_per_person_per_hour !== null && (
                    <div className="flex justify-between">
                      <span className="text-bgk-textMuted">Price / person / hour</span>
                      <span className="text-bgk-text">{formatMoney(t.price_per_person_per_hour)}</span>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <Button variant="ghost" size="sm" onClick={() => openEditModal(t)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    isLoading={cancelMutation.isPending}
                    onClick={() => {
                      if (confirm(`Cancel table ${t.table_number}?`)) cancelMutation.mutate(t.id);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => openEndModal(t)}>
                    End
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Table" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Table Number"
              value={form.table_number}
              onChange={(e) => setForm({ ...form, table_number: e.target.value })}
              placeholder="e.g. T1, Table 5"
              required
            />
            <Input
              label="Start Time"
              type="datetime-local"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              required
            />
            <Input
              label="Number of People"
              type="number"
              min={1}
              value={form.players_count}
              onChange={(e) => setForm({ ...form, players_count: Number(e.target.value) || 1 })}
              required
            />
            <Input
              label="Price Per Person Per Hour"
              type="number"
              min={0}
              step="0.01"
              value={form.price_per_person_per_hour}
              onChange={(e) => setForm({ ...form, price_per_person_per_hour: e.target.value })}
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <p className="text-sm font-medium text-bgk-text mb-2">Game Playing</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto border border-bgk-border rounded-lg p-2">
              {(games ?? []).map((game) => (
                <label key={game.id} className="flex items-center gap-2 text-sm cursor-pointer p-2 hover:bg-bgk-mainBg rounded">
                  <input
                    type="checkbox"
                    checked={form.board_game_ids.includes(game.id)}
                    onChange={() => toggleGame(game.id)}
                    className="rounded"
                  />
                  <span className="truncate">{game.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="flex-1"
              onClick={() => createMutation.mutate()}
              isLoading={createMutation.isPending}
              disabled={!canCreateTable}
            >
              Create Table
            </Button>
            <Button variant="ghost" className="flex-1" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isEditOpen} onClose={() => { setIsEditOpen(false); setEditingTable(null); }} title="Edit Table" size="lg">
        {editingTable && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Table Number"
                value={editForm.table_number}
                onChange={(e) => setEditForm({ ...editForm, table_number: e.target.value })}
                required
              />
              <Input
                label="Number of People"
                type="number"
                min={1}
                value={editForm.players_count}
                onChange={(e) => setEditForm({ ...editForm, players_count: Number(e.target.value) || 1 })}
                required
              />
              <Input
                label="Price Per Person Per Hour"
                type="number"
                min={0}
                step="0.01"
                value={editForm.price_per_person_per_hour}
                onChange={(e) => setEditForm({ ...editForm, price_per_person_per_hour: e.target.value })}
                placeholder="0.00"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-bgk-text mb-2">Games Played</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto border border-bgk-border rounded-lg p-2">
                {(games ?? []).map((game) => (
                  <label key={game.id} className="flex items-center gap-2 text-sm cursor-pointer p-2 hover:bg-bgk-mainBg rounded">
                    <input
                      type="checkbox"
                      checked={editForm.board_game_ids.includes(game.id)}
                      onChange={() => toggleEditGame(game.id)}
                      className="rounded"
                    />
                    <span className="truncate">{game.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                className="flex-1"
                onClick={() => editMutation.mutate()}
                isLoading={editMutation.isPending}
                disabled={!canEditTable}
              >
                Save Changes
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => { setIsEditOpen(false); setEditingTable(null); }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isEndOpen} onClose={() => { setIsEndOpen(false); setEndingTable(null); setCharge(''); }} title="End Table Session">
        {endingTable && (
          <div className="space-y-4">
            <Card className="bg-bgk-mainBg">
              <p className="text-sm"><strong>Table:</strong> {endingTable.table_number}</p>
              <p className="text-sm"><strong>Players:</strong> {endingTable.players_count}</p>
              <p className="text-sm"><strong>Started:</strong> {formatDateTime(endingTable.start_time)}</p>
              <p className="text-sm"><strong>Games:</strong> {endingTable.board_games?.map((g) => g.name).join(', ') ?? '-'}</p>
              {endingTable.price_per_person_per_hour !== undefined && endingTable.price_per_person_per_hour !== null && (
                <p className="text-sm"><strong>Price / person / hour:</strong> {formatMoney(endingTable.price_per_person_per_hour)}</p>
              )}
            </Card>
            <Input
              label="Total Charge (USD)"
              type="number"
              min={0}
              step="0.01"
              value={charge}
              onChange={(e) => setCharge(e.target.value)}
              placeholder="0.00"
              required
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="danger"
                className="flex-1"
                isLoading={endMutation.isPending}
                onClick={() => endMutation.mutate({ id: endingTable.id, charge: Number(charge) || 0 })}
              >
                End & Record Revenue
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => { setIsEndOpen(false); setEndingTable(null); setCharge(''); }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
