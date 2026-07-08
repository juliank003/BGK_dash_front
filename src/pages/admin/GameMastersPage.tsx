import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import { extractApiError } from '../../hooks/useApi';
import { formatDate } from '../../utils/formatDate';
import type { User } from '../../types';

const emptyForm = { name: '', email: '', password: '', status: 'active' as 'active' | 'inactive', can_manage_tables: false };

export function GameMastersPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGM, setEditingGM] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: gms, isLoading } = useQuery({
    queryKey: ['game-masters'],
    queryFn: () => adminApi.getGameMasters().then((r) => r.data.data ?? []),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => adminApi.createGameMaster(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['game-masters'] }); toast('Game Master created.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<typeof form> }) => adminApi.updateGameMaster(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['game-masters'] }); toast('Game Master updated.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'active' | 'inactive' }) => adminApi.updateGMStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['game-masters'] }); toast('Status updated.', 'success'); },
  });

  const openCreate = () => { setEditingGM(null); setForm(emptyForm); setIsModalOpen(true); };
  const openEdit = (gm: User) => {
    setEditingGM(gm);
    setForm({ name: gm.name, email: gm.email, password: '', status: gm.status, can_manage_tables: gm.can_manage_tables ?? false });
    setIsModalOpen(true);
  };
  const closeModal = () => { setIsModalOpen(false); setEditingGM(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGM) { updateMutation.mutate({ id: editingGM.id, data: form }); }
    else { createMutation.mutate(form); }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'status', header: 'Status',
      render: (gm: User) => (
        <Badge className={gm.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          {gm.status}
        </Badge>
      ),
    },
    {
      key: 'can_manage_tables', header: 'Can Manage Tables',
      render: (gm: User) => (
        <Badge className={gm.can_manage_tables ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'}>
          {gm.can_manage_tables ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    { key: 'created_at', header: 'Created', render: (gm: User) => formatDate(gm.created_at) },
    {
      key: 'actions', header: 'Actions',
      render: (gm: User) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => openEdit(gm)}>Edit</Button>
          <Button
            size="sm"
            variant={gm.status === 'active' ? 'danger' : 'secondary'}
            onClick={() => statusMutation.mutate({ id: gm.id, status: gm.status === 'active' ? 'inactive' : 'active' })}
          >
            {gm.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Game Masters</h2>
          <p className="text-sm text-bgk-textMuted">{gms?.length ?? 0} total</p>
        </div>
        <Button onClick={openCreate}>+ Add Game Master</Button>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={gms ?? []} isLoading={isLoading} keyExtractor={(gm) => gm.id} emptyMessage="No Game Masters found." />
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingGM ? 'Edit Game Master' : 'Add Game Master'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label={editingGM ? 'New Password (leave blank to keep)' : 'Password'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editingGM} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
          <label className="flex items-center gap-2 text-sm text-bgk-text">
            <input type="checkbox" checked={form.can_manage_tables} onChange={(e) => setForm({ ...form, can_manage_tables: e.target.checked })} className="rounded border-bgk-border" />
            Can Manage Tables
          </label>
          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending} className="flex-1">
              {editingGM ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" onClick={closeModal} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
