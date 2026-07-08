import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { eventApi } from '../../api/eventApi';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../hooks/useApi';
import type { Event, EventStatus } from '../../types';

const emptyForm = {
  title: '',
  description: '',
  location_name: '',
  location_address: '',
  start_at: '',
  end_at: '',
  expected_people_count: '0',
  cost_per_person_syp: '0',
  status: 'scheduled',
};

export function EventFormPage() {
  const { id } = useParams();
  const eventId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { toasts, toast, removeToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => eventApi.getEvent(eventId!).then((r) => r.data.data),
    enabled: Boolean(eventId),
  });

  useEffect(() => {
    if (!event) return;
    // Editable event fields are initialized from loaded data, then controlled locally.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      title: event.title ?? '',
      description: event.description ?? '',
      location_name: event.location_name ?? '',
      location_address: event.location_address ?? '',
      start_at: toDatetimeLocal(event.start_at),
      end_at: toDatetimeLocal(event.end_at),
      expected_people_count: String(event.expected_people_count ?? 0),
      cost_per_person_syp: String(event.cost_per_person_syp ?? 0),
      status: event.status ?? 'scheduled',
    });
  }, [event]);

  const createMutation = useMutation({
    mutationFn: () => eventApi.createEvent(toPayload(form)),
    onSuccess: (res) => {
      toast('Event created.', 'success');
      const createdId = res.data.data?.id;
      navigate(createdId ? `/admin/events/${createdId}` : '/admin/events');
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: () => eventApi.updateEvent(eventId!, toPayload(form)),
    onSuccess: () => { toast('Event updated.', 'success'); navigate(`/admin/events/${eventId}`); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const disabled = event?.status === 'completed' || event?.status === 'cancelled';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateEventForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || disabled) return;
    if (eventId) updateMutation.mutate();
    else createMutation.mutate();
  };

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4 max-w-4xl">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div>
        <h2 className="text-xl font-bold text-bgk-text">{eventId ? 'Edit Event' : 'Create Event'}</h2>
        {disabled && <p className="text-sm text-bgk-red">Completed or cancelled events cannot be edited from this screen.</p>}
      </div>
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} required disabled={disabled} />
          <TextArea label="Description" value={form.description} onChange={(value) => setForm({ ...form, description: value })} disabled={disabled} />
          <div className="grid gap-3 md:grid-cols-2">
            <Input label="Location Name" value={form.location_name} onChange={(e) => setForm({ ...form, location_name: e.target.value })} disabled={disabled} />
            <Input label="Location Address" value={form.location_address} onChange={(e) => setForm({ ...form, location_address: e.target.value })} disabled={disabled} />
            <Input label="Start At" type="datetime-local" value={form.start_at} onChange={(e) => setForm({ ...form, start_at: e.target.value })} error={errors.start_at} required disabled={disabled} />
            <Input label="End At" type="datetime-local" value={form.end_at} onChange={(e) => setForm({ ...form, end_at: e.target.value })} error={errors.end_at} required disabled={disabled} />
            <Input label="Expected People Count" type="number" min="0" value={form.expected_people_count} onChange={(e) => setForm({ ...form, expected_people_count: e.target.value })} error={errors.expected_people_count} disabled={disabled} />
            <Input label="Cost Per Person (SYP)" type="number" min="0" value={form.cost_per_person_syp} onChange={(e) => setForm({ ...form, cost_per_person_syp: e.target.value })} error={errors.cost_per_person_syp} disabled={disabled} />
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={statusOptions} disabled={disabled} />
          </div>
          {errors.date_range && <p className="text-xs text-bgk-red">{errors.date_range}</p>}
          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending} disabled={disabled}>{eventId ? 'Update Event' : 'Create Event'}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(eventId ? `/admin/events/${eventId}` : '/admin/events')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function validateEventForm(form: typeof emptyForm) {
  const errors: Record<string, string> = {};
  if (!form.title.trim()) errors.title = 'Title is required.';
  if (!form.start_at) errors.start_at = 'Start time is required.';
  if (!form.end_at) errors.end_at = 'End time is required.';
  if (form.start_at && form.end_at && new Date(form.end_at) <= new Date(form.start_at)) errors.date_range = 'End time must be after start time.';
  if (Number(form.expected_people_count) < 0) errors.expected_people_count = 'Expected people count must be 0 or more.';
  if (Number(form.cost_per_person_syp) < 0) errors.cost_per_person_syp = 'Cost must be 0 or more.';
  return errors;
}

function toPayload(form: typeof emptyForm): Partial<Event> {
  return {
    title: form.title,
    description: form.description || null,
    location_name: form.location_name || null,
    location_address: form.location_address || null,
    start_at: form.start_at,
    end_at: form.end_at,
    expected_people_count: Number(form.expected_people_count || 0),
    cost_per_person_syp: Number(form.cost_per_person_syp || 0),
    status: form.status as EventStatus,
  };
}

function toDatetimeLocal(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function TextArea({ label, value, onChange, disabled }: { label: string; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-bgk-text">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={4}
        className="w-full px-3 py-2 rounded-lg border border-bgk-border text-bgk-text text-sm focus:outline-none focus:ring-2 focus:ring-bgk-gold focus:border-transparent disabled:opacity-50"
      />
    </label>
  );
}

const statusOptions = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];
