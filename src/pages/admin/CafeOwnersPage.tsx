import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { DataTable } from '../../components/ui/DataTable';
import { Input, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../hooks/useApi';
import { formatDate } from '../../utils/formatDate';
import type { Cafe, User } from '../../types';

const emptyForm = { name: '', email: '', password: '', status: 'active' as 'active' | 'inactive' };

export function CafeOwnersPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [assignment, setAssignment] = useState({ cafeId: '', ownerId: '' });

  const { data: owners, isLoading } = useQuery({
    queryKey: ['cafe-owners'],
    queryFn: () => adminApi.getCafeOwners().then((r) => r.data.data ?? []),
  });

  const { data: cafes } = useQuery({
    queryKey: ['cafes'],
    queryFn: () => adminApi.getAdminCafes().then((r) => r.data.data ?? []),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => adminApi.createCafeOwner({ ...data, role: 'cafe_owner' }),
    onSuccess: () => { refreshAdminOwnerData(qc); toast('Cafe owner created.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<typeof form> }) => adminApi.updateCafeOwner(id, data),
    onSuccess: () => { refreshAdminOwnerData(qc); toast('Cafe owner updated.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'active' | 'inactive' }) => adminApi.updateCafeOwnerStatus(id, status),
    onSuccess: () => { refreshAdminOwnerData(qc); toast('Status updated.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const assignMutation = useMutation({
    mutationFn: () => adminApi.assignCafeOwnerToCafe(Number(assignment.cafeId), Number(assignment.ownerId)),
    onSuccess: () => { refreshAdminOwnerData(qc); toast('Cafe owner assigned to cafe.', 'success'); setAssignment({ cafeId: '', ownerId: '' }); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const removeMutation = useMutation({
    mutationFn: ({ cafeId, ownerId }: { cafeId: number; ownerId: number }) => adminApi.removeCafeOwnerFromCafe(cafeId, ownerId),
    onSuccess: () => { refreshAdminOwnerData(qc); toast('Cafe owner removed from cafe.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const openCreate = () => { setEditingOwner(null); setForm(emptyForm); setIsModalOpen(true); };
  const openEdit = (owner: User) => {
    setEditingOwner(owner);
    setForm({ name: owner.name, email: owner.email, password: '', status: owner.status });
    setIsModalOpen(true);
  };
  const closeModal = () => { setIsModalOpen(false); setEditingOwner(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOwner) {
      const payload: Partial<typeof form> = { ...form };
      if (!payload.password) delete payload.password;
      updateMutation.mutate({ id: editingOwner.id, data: payload });
    } else {
      createMutation.mutate(form);
    }
  };

  const ownerColumns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'status',
      header: 'Status',
      render: (owner: User) => (
        <Badge className={owner.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          {owner.status}
        </Badge>
      ),
    },
    { key: 'cafes', header: 'Cafes', render: (owner: User) => owner.cafes?.map((c) => c.name).join(', ') || '-' },
    { key: 'created_at', header: 'Created', render: (owner: User) => formatDate(owner.created_at) },
    {
      key: 'actions',
      header: 'Actions',
      render: (owner: User) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => openEdit(owner)}>Edit</Button>
          <Button
            size="sm"
            variant={owner.status === 'active' ? 'danger' : 'secondary'}
            onClick={() => statusMutation.mutate({ id: owner.id, status: owner.status === 'active' ? 'inactive' : 'active' })}
            isLoading={statusMutation.isPending}
          >
            {owner.status === 'active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Cafe Owners</h2>
          <p className="text-sm text-bgk-textMuted">{owners?.length ?? 0} total</p>
        </div>
        <Button onClick={openCreate}>+ Add Cafe Owner</Button>
      </div>

      <Card padding={false}>
        <DataTable
          columns={ownerColumns}
          data={owners ?? []}
          isLoading={isLoading}
          keyExtractor={(owner) => owner.id}
          emptyMessage="No cafe owners found."
        />
      </Card>

      <Card>
        <h3 className="font-bold text-bgk-text mb-4">Cafe Assignment</h3>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 md:items-end">
          <Select
            label="Cafe"
            value={assignment.cafeId}
            onChange={(e) => setAssignment({ ...assignment, cafeId: e.target.value })}
            options={(cafes ?? []).map((c) => ({ value: c.id, label: formatCafeOption(c) }))}
            placeholder="Select cafe"
          />
          <Select
            label="Cafe Owner"
            value={assignment.ownerId}
            onChange={(e) => setAssignment({ ...assignment, ownerId: e.target.value })}
            options={(owners ?? []).map((o) => ({ value: o.id, label: o.name }))}
            placeholder="Select owner"
          />
          <Button
            onClick={() => assignMutation.mutate()}
            isLoading={assignMutation.isPending}
            disabled={!assignment.cafeId || !assignment.ownerId}
          >
            Assign
          </Button>
        </div>

        <div className="mt-6 space-y-3">
          {(cafes ?? []).map((cafe) => (
            <CafeOwnerAssignments
              key={cafe.id}
              cafe={cafe}
              owners={owners ?? []}
              isRemoving={removeMutation.isPending}
              onRemove={(ownerId) => removeMutation.mutate({ cafeId: cafe.id, ownerId })}
            />
          ))}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingOwner ? 'Edit Cafe Owner' : 'Add Cafe Owner'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input
            label={editingOwner ? 'New Password (leave blank to keep)' : 'Password'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={!editingOwner}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}
            options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]}
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending} className="flex-1">
              {editingOwner ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" onClick={closeModal} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function CafeOwnerAssignments({ cafe, owners, isRemoving, onRemove }: { cafe: Cafe; owners: User[]; isRemoving: boolean; onRemove: (ownerId: number) => void }) {
  const assigned = owners.filter((owner) => owner.cafes?.some((c) => c.id === cafe.id));

  return (
    <div className="rounded-lg border border-bgk-border p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="font-semibold text-bgk-text">{cafe.name}</p>
          <p className="text-xs text-bgk-textMuted">{assigned.length} assigned owner{assigned.length === 1 ? '' : 's'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {assigned.length ? assigned.map((owner) => (
            <span key={owner.id} className="inline-flex items-center gap-2 rounded-lg bg-bgk-mainBg border border-bgk-border px-3 py-1.5 text-sm text-bgk-text">
              {owner.name}
              <button
                type="button"
                className="text-bgk-red hover:underline disabled:opacity-50"
                disabled={isRemoving}
                onClick={() => onRemove(owner.id)}
              >
                Remove
              </button>
            </span>
          )) : (
            <span className="text-sm text-bgk-textMuted">No owners assigned.</span>
          )}
        </div>
      </div>
    </div>
  );
}

function formatCafeOption(cafe: Cafe) {
  return `${cafe.name}${cafe.location ? ` - ${cafe.location}` : ''}`;
}

function refreshAdminOwnerData(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['cafe-owners'] });
  qc.invalidateQueries({ queryKey: ['cafes'] });
}
