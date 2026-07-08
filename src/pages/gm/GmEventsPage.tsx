import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventApi } from '../../api/eventApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatDate';
import { eventStatusBadge, compactStatusBadge } from '../../utils/statusHelpers';
import type { Event } from '../../types';

export function GmEventsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: events, isLoading } = useQuery({
    queryKey: ['gm-events'],
    queryFn: () => eventApi.getMyEvents().then((r) => r.data.data ?? []),
  });

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (event: Event) => (
        <Link className="font-semibold text-bgk-navy hover:underline" to={`/gm/events/${event.id}`}>
          {event.title}
        </Link>
      ),
    },
    { key: 'location', header: 'Location', render: (event: Event) => event.location_name ?? '-' },
    { key: 'date', header: 'Date / Time', render: (event: Event) => formatDateTime(event.start_at) },
    { key: 'status', header: 'Status', render: (event: Event) => <StatusBadge status={event.status} /> },
    {
      key: 'attendance',
      header: 'My Attendance',
      render: (event: Event) => (
        <CompactBadge status={event.game_master_assignments?.find((assignment) => assignment.game_master_id === user?.id)?.attendance_status ?? 'assigned'} />
      ),
    },
    { key: 'expected', header: 'Expected', render: (event: Event) => event.expected_people_count ?? 0 },
    {
      key: 'actions',
      header: 'Actions',
      render: (event: Event) => (
        <Button size="sm" variant="ghost" onClick={() => navigate(`/gm/events/${event.id}`)}>
          View Event
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">My Events</h2>
        <p className="text-sm text-bgk-textMuted">{events?.length ?? 0} assigned</p>
      </div>

      <div className="bg-white rounded-xl border border-bgk-border overflow-hidden">
        <DataTable
          columns={columns}
          data={events ?? []}
          isLoading={isLoading}
          keyExtractor={(event) => event.id}
          emptyMessage="No assigned events found."
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const badge = eventStatusBadge(status);
  return <Badge className={`${badge.bg} ${badge.text}`}>{badge.label}</Badge>;
}

function CompactBadge({ status }: { status: string }) {
  const badge = compactStatusBadge(status);
  return <Badge className={`${badge.bg} ${badge.text} capitalize`}>{badge.label}</Badge>;
}
