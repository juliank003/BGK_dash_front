import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventApi } from '../../api/eventApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { Input, Select } from '../../components/ui/Input';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../hooks/useApi';
import { formatDateTime } from '../../utils/formatDate';
import { formatSyp } from '../../utils/formatMoney';
import { eventStatusBadge } from '../../utils/statusHelpers';
import type { Event } from '../../types';

export function EventsListPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [filters, setFilters] = useState({ status: '', date_from: '', date_to: '', search: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['events', filters],
    queryFn: () => eventApi.getEvents(clean(filters)).then((r) => r.data),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => eventApi.cancelEvent(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['events'] }); toast('Event cancelled.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => eventApi.completeEvent(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['events'] }); toast('Event completed.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const events = Array.isArray(data?.data) ? data.data : [];
  const total = 'meta' in (data ?? {}) ? (data as { meta?: { total?: number } }).meta?.total ?? events.length : events.length;

  const columns = [
    { key: 'title', header: 'Title', render: (event: Event) => <Link className="font-semibold text-bgk-navy hover:underline" to={`/admin/events/${event.id}`}>{event.title}</Link> },
    { key: 'location', header: 'Location', render: (event: Event) => event.location_name ?? 'â€”' },
    { key: 'start_at', header: 'Start', render: (event: Event) => formatDateTime(event.start_at) },
    { key: 'end_at', header: 'End', render: (event: Event) => formatDateTime(event.end_at) },
    { key: 'status', header: 'Status', render: (event: Event) => <StatusBadge status={event.status} /> },
    { key: 'expected_people_count', header: 'Expected', render: (event: Event) => event.expected_people_count ?? 0 },
    { key: 'cost_per_person_syp', header: 'Price', render: (event: Event) => formatSyp(event.cost_per_person_syp) },
    { key: 'gms', header: 'GMs', render: (event: Event) => event.assigned_game_masters_count ?? event.game_master_assignments?.length ?? 0 },
    { key: 'attendees', header: 'Attendees', render: (event: Event) => event.actual_attendees_count ?? event.participants?.length ?? 'â€”' },
    {
      key: 'actions',
      header: 'Actions',
      render: (event: Event) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" onClick={() => navigate(`/admin/events/${event.id}`)}>View</Button>
          <Button size="sm" variant="ghost" disabled={isClosed(event)} onClick={() => navigate(`/admin/events/${event.id}/edit`)}>Edit</Button>
          {!isClosed(event) && (
            <>
              <Button size="sm" variant="danger" onClick={() => confirm('Cancel this event?') && cancelMutation.mutate(event.id)}>Cancel</Button>
              <Button size="sm" variant="secondary" onClick={() => confirm('Mark this event as completed?') && completeMutation.mutate(event.id)}>Complete</Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Events</h2>
          <p className="text-sm text-bgk-textMuted">{total} total</p>
        </div>
        <Button onClick={() => navigate('/admin/events/create')}>+ Create Event</Button>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border p-4 grid gap-3 md:grid-cols-5">
        <Input label="Search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Title or location" />
        <Select label="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} placeholder="All statuses" options={eventStatusOptions} />
        <Input label="From" type="date" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} />
        <Input label="To" type="date" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} />
        <div className="flex items-end">
          <Button className="w-full" variant="ghost" onClick={() => setFilters({ status: '', date_from: '', date_to: '', search: '' })}>Clear</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable columns={columns} data={events} isLoading={isLoading} keyExtractor={(event) => event.id} emptyMessage="No events found." />
      </div>
    </div>
  );
}

function clean(filters: Record<string, string>) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

function isClosed(event: Event) {
  return ['completed', 'cancelled'].includes(event.status);
}

function StatusBadge({ status }: { status: string }) {
  const badge = eventStatusBadge(status);
  return <Badge className={`${badge.bg} ${badge.text}`}>{badge.label}</Badge>;
}

const eventStatusOptions = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];
