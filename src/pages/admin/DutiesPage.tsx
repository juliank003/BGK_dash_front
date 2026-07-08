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
import { formatDate, formatDateTime, formatTime } from '../../utils/formatDate';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import type { Cafe, Duty } from '../../types';

const emptyForm = {
  user_id: '',
  cafe_id: '',
  duty_date: '',
  scheduled_start_time: '',
  scheduled_end_time: '',
  notes: '',
};

export function DutiesPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDuty, setEditingDuty] = useState<Duty | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ status: '', date: '', cafe_id: '' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { data: gms } = useQuery({
    queryKey: ['game-masters'],
    queryFn: () => adminApi.getGameMasters().then((r) => r.data.data ?? []),
  });

  const { data: cafes, isLoading: loadingCafes, isError: cafesError } = useQuery({
    queryKey: ['admin-cafes', 'active'],
    queryFn: () => adminApi.getAdminCafes('active').then((r) => r.data.data ?? []),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['duties', filters],
    queryFn: () => adminApi.getDuties(Object.fromEntries(Object.entries(filters).filter(([, v]) => v))).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (d: typeof form) => adminApi.createDuty(toDutyPayload(d)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['duties'] }); toast('Duty created.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof form }) => adminApi.updateDuty(id, toDutyPayload(data)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['duties'] }); toast('Duty updated.', 'success'); closeModal(); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => adminApi.cancelDuty(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['duties'] }); toast('Duty cancelled.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const openCreate = () => {
    setEditingDuty(null);
    setForm(emptyForm);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEdit = (duty: Duty) => {
    setEditingDuty(duty);
    setForm({
      user_id: String(duty.user_id),
      cafe_id: String(duty.cafe_id),
      duty_date: duty.duty_date,
      scheduled_start_time: duty.scheduled_start_time?.slice(0, 5) ?? '',
      scheduled_end_time: duty.scheduled_end_time?.slice(0, 5) ?? '',
      notes: duty.notes ?? '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDuty(null);
    setFormErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateDutyForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (editingDuty) updateMutation.mutate({ id: editingDuty.id, data: form });
    else createMutation.mutate(form);
  };

  const duties = data?.data ?? [];

  const columns = [
    { key: 'user', header: 'Game Master', render: (d: Duty) => d.user?.name ?? '-' },
    { key: 'cafe', header: 'Cafe', render: (d: Duty) => d.cafe?.name ?? '-' },
    { key: 'duty_date', header: 'Date', render: (d: Duty) => formatDate(d.duty_date) },
    {
      key: 'time',
      header: 'Scheduled Time',
      render: (d: Duty) => `${formatTime(d.scheduled_start_time)} - ${formatTime(d.scheduled_end_time)}`,
    },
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
      render: (d: Duty) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => openEdit(d)}>Edit</Button>
          {['scheduled', 'missed'].includes(d.status) && (
            <Button size="sm" variant="danger" onClick={() => { if (confirm('Cancel this duty?')) cancelMutation.mutate(d.id); }}>
              Cancel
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
          <h2 className="text-xl font-bold text-bgk-text">Duties</h2>
          <p className="text-sm text-bgk-textMuted">{data?.meta?.total ?? 0} total</p>
        </div>
        <Button onClick={openCreate}>+ Schedule Duty</Button>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border p-4 flex gap-4 flex-wrap">
        <div className="flex-1 min-w-32">
          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={[
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'started', label: 'Started' },
              { value: 'completed', label: 'Completed' },
              { value: 'missed', label: 'Missed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            placeholder="All statuses"
          />
        </div>
        <div className="flex-1 min-w-32">
          <Input label="Date" type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        </div>
        <div className="flex-1 min-w-48">
          <Select
            label="Cafe"
            value={filters.cafe_id}
            onChange={(e) => setFilters({ ...filters, cafe_id: e.target.value })}
            options={(cafes ?? []).map((c) => ({ value: c.id, label: formatCafeOption(c) }))}
            placeholder="All cafes"
          />
        </div>
        <div className="flex items-end">
          <Button variant="ghost" size="sm" onClick={() => setFilters({ status: '', date: '', cafe_id: '' })}>Clear</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={duties} isLoading={isLoading} keyExtractor={(d) => d.id} emptyMessage="No duties found." />
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingDuty ? 'Update Duty' : 'Schedule Duty'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Game Master"
            value={form.user_id}
            onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            options={(gms ?? []).map((gm) => ({ value: gm.id, label: gm.name }))}
            placeholder="Select Game Master"
            error={formErrors.user_id}
            required
          />
          <Select
            label="Cafe / Location"
            value={form.cafe_id}
            onChange={(e) => setForm({ ...form, cafe_id: e.target.value })}
            options={(cafes ?? []).map((c) => ({ value: c.id, label: formatCafeOption(c) }))}
            placeholder={loadingCafes ? 'Loading cafes...' : 'Select Cafe'}
            error={formErrors.cafe_id ?? (cafesError ? 'Failed to load cafes.' : undefined)}
            disabled={loadingCafes || cafesError}
            required
          />
          <Input label="Date" type="date" value={form.duty_date} onChange={(e) => setForm({ ...form, duty_date: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Time" type="time" value={form.scheduled_start_time} onChange={(e) => setForm({ ...form, scheduled_start_time: e.target.value })} error={formErrors.scheduled_start_time} required />
            <Input label="End Time" type="time" value={form.scheduled_end_time} onChange={(e) => setForm({ ...form, scheduled_end_time: e.target.value })} error={formErrors.scheduled_end_time} required />
          </div>
          {formErrors.time_range && <p className="text-xs text-bgk-red">{formErrors.time_range}</p>}
          <Input label="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any special notes..." />
          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending} className="flex-1">
              {editingDuty ? 'Update' : 'Schedule'}
            </Button>
            <Button type="button" variant="ghost" onClick={closeModal} className="flex-1">Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function toDutyPayload(form: typeof emptyForm): Partial<Duty> {
  return {
    user_id: Number(form.user_id),
    cafe_id: Number(form.cafe_id),
    duty_date: form.duty_date,
    scheduled_start_time: form.scheduled_start_time,
    scheduled_end_time: form.scheduled_end_time,
    notes: form.notes || null,
  } as Partial<Duty>;
}

function validateDutyForm(form: typeof emptyForm) {
  const errors: Record<string, string> = {};
  if (!form.user_id) errors.user_id = 'Select a Game Master.';
  if (!form.cafe_id) errors.cafe_id = 'Select a cafe.';
  if (!form.scheduled_start_time) errors.scheduled_start_time = 'Start time is required.';
  if (!form.scheduled_end_time) errors.scheduled_end_time = 'End time is required.';
  if (form.scheduled_start_time && form.scheduled_end_time && form.scheduled_start_time >= form.scheduled_end_time) {
    errors.time_range = 'Scheduled end time must be after start time.';
  }
  return errors;
}

function formatCafeOption(cafe: Cafe) {
  return `${cafe.name}${cafe.location ? ` - ${cafe.location}` : ''}`;
}
