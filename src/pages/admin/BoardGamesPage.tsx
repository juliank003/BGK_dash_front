import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { boardGameApi } from '../../api/boardGameApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import { extractApiError } from '../../hooks/useApi';
import type { BoardGame } from '../../types';

const emptyForm = { name: '', category: '', min_players: 2, max_players: 4, average_duration: 60, status: 'active' as 'active' | 'inactive' };

export function BoardGamesPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<BoardGame | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: games, isLoading } = useQuery({
    queryKey: ['board-games'],
    queryFn: () => boardGameApi.getAll().then((r) => r.data.data ?? []),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => boardGameApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['board-games'] }); toast('Board game added.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<typeof form> }) => boardGameApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['board-games'] }); toast('Board game updated.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const disableMutation = useMutation({
    mutationFn: (id: number) => boardGameApi.disable(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['board-games'] }); toast('Board game disabled.', 'success'); },
  });

  const openCreate = () => { setEditingGame(null); setForm(emptyForm); setIsModalOpen(true); };
  const openEdit = (g: BoardGame) => {
    setEditingGame(g);
    setForm({ name: g.name, category: g.category ?? '', min_players: g.min_players, max_players: g.max_players, average_duration: g.average_duration ?? 60, status: g.status });
    setIsModalOpen(true);
  };
  const closeModal = () => { setIsModalOpen(false); setEditingGame(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGame) updateMutation.mutate({ id: editingGame.id, data: form });
    else createMutation.mutate(form);
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'category', header: 'Category', render: (g: BoardGame) => g.category ?? '—' },
    { key: 'players', header: 'Players', render: (g: BoardGame) => `${g.min_players}–${g.max_players}` },
    { key: 'average_duration', header: 'Avg Duration', render: (g: BoardGame) => g.average_duration ? `${g.average_duration}min` : '—' },
    { key: 'play_count', header: 'Times Played', render: (g: BoardGame) => g.play_count ?? 0 },
    {
      key: 'status', header: 'Status',
      render: (g: BoardGame) => (
        <Badge className={g.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          {g.status}
        </Badge>
      ),
    },
    {
      key: 'actions', header: 'Actions',
      render: (g: BoardGame) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => openEdit(g)}>Edit</Button>
          {g.status === 'active' && (
            <Button size="sm" variant="danger" onClick={() => { if (confirm('Disable this game?')) disableMutation.mutate(g.id); }}>
              Disable
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Board Games</h2>
          <p className="text-sm text-bgk-textMuted">{games?.length ?? 0} games in catalog</p>
        </div>
        <Button onClick={openCreate}>+ Add Game</Button>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={games ?? []} isLoading={isLoading} keyExtractor={(g) => g.id} emptyMessage="No board games found." />
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingGame ? 'Edit Board Game' : 'Add Board Game'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Game Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Strategy, Cooperative" />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Min Players" type="number" min={1} value={form.min_players} onChange={(e) => setForm({ ...form, min_players: parseInt(e.target.value) })} />
            <Input label="Max Players" type="number" min={1} value={form.max_players} onChange={(e) => setForm({ ...form, max_players: parseInt(e.target.value) })} />
            <Input label="Avg Duration (min)" type="number" min={1} value={form.average_duration} onChange={(e) => setForm({ ...form, average_duration: parseInt(e.target.value) })} />
          </div>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending} className="flex-1">
              {editingGame ? 'Update' : 'Add Game'}
            </Button>
            <Button type="button" variant="ghost" onClick={closeModal} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
