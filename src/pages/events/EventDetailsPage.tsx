import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { eventApi } from '../../api/eventApi';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { DataTable } from '../../components/ui/DataTable';
import { Input, Select } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { ToastContainer } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../hooks/useApi';
import { formatDateTime, formatDuration } from '../../utils/formatDate';
import { formatSyp } from '../../utils/formatMoney';
import { compactStatusBadge, eventStatusBadge } from '../../utils/statusHelpers';
import type {
  Event,
  EventFinancialSummary,
  EventGameMasterAssignment,
  EventParticipant,
  ReservationGroup,
  User,
} from '../../types';

type Mode = 'admin' | 'gm';
type Tab = 'overview' | 'gms' | 'reservations' | 'participants' | 'summary';

const tabs: { key: Tab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'gms', label: 'Game Masters' },
  { key: 'reservations', label: 'Reservation Groups' },
  { key: 'participants', label: 'Participants' },
  { key: 'summary', label: 'Financial Summary' },
];

const attendanceOptions = [
  { value: 'assigned', label: 'Assigned' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'attended', label: 'Attended' },
  { value: 'absent', label: 'Absent' },
  { value: 'cancelled', label: 'Cancelled' },
];

const reservationStatusOptions = [
  { value: 'reserved', label: 'Reserved' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'no_show', label: 'No Show' },
  { value: 'cancelled', label: 'Cancelled' },
];

const participantOptions = {
  gender: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }],
  occupation: [
    { value: 'student', label: 'Student' },
    { value: 'employee', label: 'Employee' },
    { value: 'freelancer', label: 'Freelancer' },
    { value: 'unemployed', label: 'Unemployed' },
    { value: 'other', label: 'Other' },
  ],
  payment: [
    { value: 'unpaid', label: 'Unpaid' },
    { value: 'paid', label: 'Paid' },
    { value: 'free', label: 'Free' },
    { value: 'refunded', label: 'Refunded' },
  ],
};

const emptyReservation = {
  group_name: '',
  contact_name: '',
  contact_phone: '',
  reserved_people_count: '0',
  cost_per_person_syp: '',
  reservation_status: 'reserved',
  notes: '',
};

const emptyParticipant = {
  full_name: '',
  phone_number: '',
  gender: '',
  occupation_type: '',
  study_or_work_details: '',
  city: '',
  area: '',
  reservation_group_id: '',
  payment_status: 'unpaid',
  paid_amount_syp: '0',
  attended_at: '',
};

export function EventDetailsPage({ mode }: { mode: Mode }) {
  const { id } = useParams();
  const eventId = Number(id);
  const isAdmin = mode === 'admin';
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [assignGmId, setAssignGmId] = useState('');
  const [reservationModal, setReservationModal] = useState<ReservationGroup | null | 'new'>(null);
  const [participantModal, setParticipantModal] = useState<EventParticipant | null | 'new'>(null);

  const eventQuery = useQuery({
    queryKey: [isAdmin ? 'event' : 'gm-event', eventId],
    queryFn: () => (isAdmin ? eventApi.getEvent(eventId) : eventApi.getMyEvent(eventId)).then((r) => r.data.data),
    enabled: Number.isFinite(eventId),
  });

  const gmsQuery = useQuery({
    queryKey: ['game-masters'],
    queryFn: () => adminApi.getGameMasters().then((r) => r.data.data ?? []),
    enabled: isAdmin,
  });

  const reservationsQuery = useQuery({
    queryKey: ['event-reservations', eventId],
    queryFn: () => eventApi.getReservationGroups(eventId).then((r) => r.data.data ?? []),
    enabled: Number.isFinite(eventId),
  });

  const participantsQuery = useQuery({
    queryKey: ['event-participants', eventId],
    queryFn: () => eventApi.getParticipants(eventId).then((r) => r.data.data ?? []),
    enabled: Number.isFinite(eventId),
  });

  const summaryQuery = useQuery({
    queryKey: ['event-summary', eventId],
    queryFn: () => eventApi.getEventSummary(eventId).then((r) => r.data.data),
    enabled: isAdmin && Number.isFinite(eventId),
  });

  const invalidateEvent = () => {
    qc.invalidateQueries({ queryKey: ['event', eventId] });
    qc.invalidateQueries({ queryKey: ['gm-event', eventId] });
    qc.invalidateQueries({ queryKey: ['events'] });
    qc.invalidateQueries({ queryKey: ['gm-events'] });
    qc.invalidateQueries({ queryKey: ['event-reservations', eventId] });
    qc.invalidateQueries({ queryKey: ['event-participants', eventId] });
    qc.invalidateQueries({ queryKey: ['event-summary', eventId] });
  };

  const cancelMutation = useMutation({
    mutationFn: () => eventApi.cancelEvent(eventId),
    onSuccess: () => { invalidateEvent(); toast('Event cancelled.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const completeMutation = useMutation({
    mutationFn: () => eventApi.completeEvent(eventId),
    onSuccess: () => { invalidateEvent(); toast('Event completed.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const assignMutation = useMutation({
    mutationFn: () => eventApi.assignGameMaster(eventId, Number(assignGmId)),
    onSuccess: () => { setAssignGmId(''); invalidateEvent(); toast('Game Master assigned.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const removeGmMutation = useMutation({
    mutationFn: (gameMasterId: number) => eventApi.removeGameMaster(eventId, gameMasterId),
    onSuccess: () => { invalidateEvent(); toast('Game Master removed.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const attendanceMutation = useMutation({
    mutationFn: ({ gmId, status }: { gmId: number; status: string }) =>
      eventApi.updateGameMasterAttendance(eventId, gmId, { attendance_status: status as EventGameMasterAssignment['attendance_status'] }),
    onSuccess: () => { invalidateEvent(); toast('Attendance updated.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const deleteReservationMutation = useMutation({
    mutationFn: (reservationId: number) => eventApi.deleteReservationGroup(reservationId),
    onSuccess: () => { invalidateEvent(); toast('Reservation group deleted.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const deleteParticipantMutation = useMutation({
    mutationFn: (participantId: number) => eventApi.deleteParticipant(participantId),
    onSuccess: () => { invalidateEvent(); toast('Participant deleted.', 'success'); },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const event = eventQuery.data;
  const reservations = reservationsQuery.data ?? event?.reservation_groups ?? [];
  const participants = participantsQuery.data ?? event?.participants ?? [];
  const assignments = event?.game_master_assignments ?? [];
  const summary = summaryQuery.data ?? event?.financial_summary;
  const myAssignment = !isAdmin && user ? assignments.find((assignment) => assignmentGmId(assignment) === user.id) : undefined;

  const visibleTabs = isAdmin ? tabs : tabs.filter((tab) => tab.key !== 'gms' && tab.key !== 'summary');

  if (eventQuery.isLoading) return <LoadingState />;
  if (!event) return <Card><p className="text-sm text-bgk-textMuted">Event not found.</p></Card>;

  const isClosed = ['completed', 'cancelled'].includes(event.status);
  const myGmId = myAssignment ? assignmentGmId(myAssignment) : null;

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-bgk-text">{event.title}</h2>
            <StatusBadge status={event.status} />
          </div>
          <p className="text-sm text-bgk-textMuted">{event.location_name ?? 'No location'} · {formatDateTime(event.start_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <>
              <Button variant="ghost" onClick={() => navigate('/admin/events')}>Back</Button>
              <Button variant="ghost" disabled={isClosed} onClick={() => navigate(`/admin/events/${event.id}/edit`)}>Edit</Button>
              {!isClosed && (
                <>
                  <Button variant="danger" onClick={() => window.confirm('Cancel this event?') && cancelMutation.mutate()} isLoading={cancelMutation.isPending}>Cancel</Button>
                  <Button variant="secondary" onClick={() => window.confirm('Mark this event as completed?') && completeMutation.mutate()} isLoading={completeMutation.isPending}>Complete</Button>
                </>
              )}
            </>
          )}
          {!isAdmin && <Button variant="ghost" onClick={() => navigate('/gm/events')}>Back</Button>}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-bgk-border">
        {visibleTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 whitespace-nowrap ${
              activeTab === tab.key ? 'border-bgk-gold text-bgk-navy' : 'border-transparent text-bgk-textMuted hover:text-bgk-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && <Overview event={event} summary={summary} />}
      {activeTab === 'gms' && isAdmin && (
        <GameMastersTab
          assignments={assignments}
          gameMasters={gmsQuery.data ?? []}
          assignGmId={assignGmId}
          setAssignGmId={setAssignGmId}
          onAssign={() => assignGmId && assignMutation.mutate()}
          assignLoading={assignMutation.isPending}
          onRemove={(gmId) => window.confirm('Remove this Game Master?') && removeGmMutation.mutate(gmId)}
          onAttendance={(gmId, status) => attendanceMutation.mutate({ gmId, status })}
        />
      )}
      {activeTab === 'reservations' && (
        <ReservationsTab
          isAdmin={isAdmin}
          reservations={reservations}
          isLoading={reservationsQuery.isLoading}
          onNew={() => setReservationModal('new')}
          onEdit={(reservation) => setReservationModal(reservation)}
          onDelete={(reservationId) => window.confirm('Delete this reservation group?') && deleteReservationMutation.mutate(reservationId)}
        />
      )}
      {activeTab === 'participants' && (
        <ParticipantsTab
          currentUserId={user?.id ?? null}
          canCreate={!isAdmin && !isClosed}
          participants={participants}
          reservations={reservations}
          isLoading={participantsQuery.isLoading}
          onNew={() => setParticipantModal('new')}
          onEdit={(participant) => setParticipantModal(participant)}
          onDelete={(participantId) => window.confirm('Delete this participant?') && deleteParticipantMutation.mutate(participantId)}
          isAdmin={isAdmin}
        />
      )}
      {activeTab === 'summary' && isAdmin && <FinancialSummary summary={summary} isLoading={summaryQuery.isLoading} />}

      {!isAdmin && myGmId && (
        <Card className="space-y-3">
          <h3 className="font-semibold text-bgk-text">My Attendance</h3>
          <div className="grid gap-3 md:grid-cols-[240px_auto]">
            <Select
              label="Attendance Status"
              value={myAssignment?.attendance_status ?? 'assigned'}
              onChange={(e) => attendanceMutation.mutate({ gmId: myGmId, status: e.target.value })}
              options={attendanceOptions}
            />
            <div className="flex items-end">
              <p className="text-sm text-bgk-textMuted">
                Check in: {formatDateTime(myAssignment?.check_in_at)} · Check out: {formatDateTime(myAssignment?.check_out_at)}
              </p>
            </div>
          </div>
        </Card>
      )}

      <ReservationFormModal
        eventId={eventId}
        reservation={reservationModal}
        onClose={() => setReservationModal(null)}
        onSaved={() => { setReservationModal(null); invalidateEvent(); toast('Reservation group saved.', 'success'); }}
        onError={(message) => toast(message, 'error')}
      />
      <ParticipantFormModal
        eventId={eventId}
        participant={participantModal}
        reservations={reservations}
        onClose={() => setParticipantModal(null)}
        onSaved={() => { setParticipantModal(null); invalidateEvent(); toast('Participant saved.', 'success'); }}
        onError={(message) => toast(message, 'error')}
      />
    </div>
  );
}

function Overview({ event, summary }: { event: Event; summary?: EventFinancialSummary }) {
  const durationMinutes = useMemo(() => {
    const start = new Date(event.start_at).getTime();
    const end = new Date(event.end_at).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
    return Math.round((end - start) / 60000);
  }, [event.start_at, event.end_at]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2 space-y-4">
        <div>
          <h3 className="font-semibold text-bgk-text">Event Details</h3>
          <p className="text-sm text-bgk-textMuted whitespace-pre-line mt-1">{event.description || 'No description provided.'}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Info label="Location" value={event.location_name ?? '-'} />
          <Info label="Address" value={event.location_address ?? '-'} />
          <Info label="Start" value={formatDateTime(event.start_at)} />
          <Info label="End" value={formatDateTime(event.end_at)} />
          <Info label="Duration" value={formatDuration(durationMinutes)} />
          <Info label="Cost Per Person" value={formatSyp(event.cost_per_person_syp)} />
        </div>
      </Card>
      <Card className="space-y-3">
        <h3 className="font-semibold text-bgk-text">Counts</h3>
        <Info label="Expected People" value={event.expected_people_count ?? 0} />
        <Info label="Assigned Game Masters" value={event.assigned_game_masters_count ?? event.game_master_assignments?.length ?? 0} />
        <Info label="Actual Attendees" value={event.actual_attendees_count ?? summary?.actual_attendees_count ?? event.participants?.length ?? 0} />
        <Info label="Expected Revenue" value={formatSyp(summary?.expected_revenue_from_expected_count ?? ((event.expected_people_count ?? 0) * (event.cost_per_person_syp ?? 0)))} />
      </Card>
    </div>
  );
}

function GameMastersTab(props: {
  assignments: EventGameMasterAssignment[];
  gameMasters: User[];
  assignGmId: string;
  setAssignGmId: (value: string) => void;
  onAssign: () => void;
  assignLoading: boolean;
  onRemove: (gmId: number) => void;
  onAttendance: (gmId: number, status: string) => void;
}) {
  const assignedIds = props.assignments.map(assignmentGmId).filter(Boolean);
  const gmOptions = props.gameMasters
    .filter((gm) => !assignedIds.includes(gm.id))
    .map((gm) => ({ value: gm.id, label: gm.name }));
  const columns = [
    { key: 'name', header: 'Game Master', render: (row: EventGameMasterAssignment) => assignmentName(row) },
    { key: 'attendance_status', header: 'Attendance', render: (row: EventGameMasterAssignment) => <CompactBadge status={row.attendance_status} /> },
    { key: 'check_in_at', header: 'Check In', render: (row: EventGameMasterAssignment) => formatDateTime(row.check_in_at) },
    { key: 'check_out_at', header: 'Check Out', render: (row: EventGameMasterAssignment) => formatDateTime(row.check_out_at) },
    { key: 'notes', header: 'Notes', render: (row: EventGameMasterAssignment) => row.notes ?? '-' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: EventGameMasterAssignment) => {
        const gmId = assignmentGmId(row);
        return (
          <div className="flex flex-wrap gap-2">
            <Select
              aria-label="Attendance"
              value={row.attendance_status}
              onChange={(e) => gmId && props.onAttendance(gmId, e.target.value)}
              options={attendanceOptions}
              className="min-w-32"
            />
            <Button size="sm" variant="danger" disabled={!gmId} onClick={() => gmId && props.onRemove(gmId)}>Remove</Button>
          </div>
        );
      },
    },
  ];

  return (
    <Card className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <Select
          label="Assign Game Master"
          value={props.assignGmId}
          onChange={(e) => props.setAssignGmId(e.target.value)}
          options={gmOptions}
          placeholder="Select a Game Master"
        />
        <div className="flex items-end">
          <Button onClick={props.onAssign} disabled={!props.assignGmId} isLoading={props.assignLoading}>Assign</Button>
        </div>
      </div>
      <DataTable columns={columns} data={props.assignments} keyExtractor={(row) => row.id ?? assignmentGmId(row) ?? assignmentName(row)} emptyMessage="No Game Masters assigned." />
    </Card>
  );
}

function ReservationsTab(props: {
  isAdmin: boolean;
  reservations: ReservationGroup[];
  isLoading: boolean;
  onNew: () => void;
  onEdit: (reservation: ReservationGroup) => void;
  onDelete: (reservationId: number) => void;
}) {
  const columns = [
    { key: 'group_name', header: 'Group', render: (row: ReservationGroup) => <span className="font-medium">{row.group_name}</span> },
    { key: 'contact_name', header: 'Contact', render: (row: ReservationGroup) => row.contact_name ?? '-' },
    { key: 'contact_phone', header: 'Phone', render: (row: ReservationGroup) => row.contact_phone ?? '-' },
    { key: 'reserved_people_count', header: 'People' },
    { key: 'cost_per_person_syp', header: 'Each', render: (row: ReservationGroup) => formatSyp(row.cost_per_person_syp) },
    { key: 'total', header: 'Total', render: (row: ReservationGroup) => formatSyp((row.reserved_people_count ?? 0) * (row.cost_per_person_syp ?? 0)) },
    { key: 'reservation_status', header: 'Status', render: (row: ReservationGroup) => <CompactBadge status={row.reservation_status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: ReservationGroup) => props.isAdmin ? (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => props.onEdit(row)}>Edit</Button>
          <Button size="sm" variant="danger" onClick={() => props.onDelete(row.id)}>Delete</Button>
        </div>
      ) : '-',
    },
  ];

  return (
    <Card className="space-y-4">
      <div className="flex justify-between gap-3">
        <div>
          <h3 className="font-semibold text-bgk-text">Reservation Groups</h3>
          <p className="text-sm text-bgk-textMuted">{props.reservations.length} groups</p>
        </div>
        {props.isAdmin && <Button onClick={props.onNew}>+ Add Group</Button>}
      </div>
      <DataTable columns={columns} data={props.reservations} isLoading={props.isLoading} keyExtractor={(row) => row.id} emptyMessage="No reservation groups found." />
    </Card>
  );
}

function ParticipantsTab(props: {
  currentUserId: number | null;
  canCreate: boolean;
  participants: EventParticipant[];
  reservations: ReservationGroup[];
  isLoading: boolean;
  onNew: () => void;
  onEdit: (participant: EventParticipant) => void;
  onDelete: (participantId: number) => void;
  isAdmin: boolean;
}) {
  const groupName = (id: number | null) => props.reservations.find((group) => group.id === id)?.group_name ?? '-';
  const columns = [
    { key: 'full_name', header: 'Full Name', render: (row: EventParticipant) => <span className="font-medium">{row.full_name}</span> },
    { key: 'phone_number', header: 'Phone', render: (row: EventParticipant) => row.phone_number ?? '-' },
    { key: 'gender', header: 'Gender', render: (row: EventParticipant) => row.gender ?? '-' },
    { key: 'occupation_type', header: 'Occupation', render: (row: EventParticipant) => row.occupation_type ?? '-' },
    { key: 'city', header: 'City / Area', render: (row: EventParticipant) => [row.city, row.area].filter(Boolean).join(' / ') || '-' },
    { key: 'reservation_group', header: 'Group', render: (row: EventParticipant) => row.reservation_group?.group_name ?? groupName(row.reservation_group_id) },
    { key: 'payment_status', header: 'Payment', render: (row: EventParticipant) => <CompactBadge status={row.payment_status} /> },
    { key: 'paid_amount_syp', header: 'Paid', render: (row: EventParticipant) => formatSyp(row.paid_amount_syp) },
    { key: 'added_by', header: 'Added By GM', render: (row: EventParticipant) => row.added_by_game_master?.name ?? row.added_by_game_master_id ?? '-' },
    { key: 'attended_at', header: 'Attended At', render: (row: EventParticipant) => formatDateTime(row.attended_at) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: EventParticipant) => {
        const canManageRow = props.isAdmin || row.added_by_game_master_id === props.currentUserId;
        return canManageRow ? (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => props.onEdit(row)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => props.onDelete(row.id)}>Delete</Button>
          </div>
        ) : '-';
      },
    },
  ];

  return (
    <Card className="space-y-4">
      <div className="flex justify-between gap-3">
        <div>
          <h3 className="font-semibold text-bgk-text">Participants</h3>
          <p className="text-sm text-bgk-textMuted">{props.participants.length} attendees</p>
        </div>
        {props.canCreate && <Button onClick={props.onNew}>+ Add Participant</Button>}
      </div>
      <DataTable columns={columns} data={props.participants} isLoading={props.isLoading} keyExtractor={(row) => row.id} emptyMessage="No participants found." />
    </Card>
  );
}

function FinancialSummary({ summary, isLoading }: { summary?: EventFinancialSummary; isLoading: boolean }) {
  if (isLoading) return <LoadingState />;
  if (!summary) return <Card><p className="text-sm text-bgk-textMuted">No financial summary available.</p></Card>;
  const cards = [
    ['Expected Revenue', formatSyp(summary.expected_revenue_from_expected_count)],
    ['Reservation Revenue', formatSyp(summary.expected_revenue_from_reservations)],
    ['Actual Revenue', formatSyp(summary.actual_revenue_from_paid_participants)],
    ['Actual Attendees', summary.actual_attendees_count],
    ['Unpaid Participants', summary.unpaid_participants_count],
    ['GM Attendance', `${summary.attended_game_masters_count} attended / ${summary.absent_game_masters_count} absent`],
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <Card key={label} className="space-y-1">
            <p className="text-sm text-bgk-textMuted">{label}</p>
            <p className="text-2xl font-bold text-bgk-text">{value}</p>
          </Card>
        ))}
      </div>
      <Card className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Info label="Expected People" value={summary.expected_people_count} />
        <Info label="Reserved People" value={summary.reserved_people_count} />
        <Info label="Cost Per Person" value={formatSyp(summary.cost_per_person_syp)} />
        <Info label="Free Participants" value={summary.free_participants_count} />
        <Info label="Refunded Participants" value={summary.refunded_participants_count} />
        <Info label="No-show Groups" value={summary.no_show_groups_count} />
        <Info label="Assigned Game Masters" value={summary.assigned_game_masters_count} />
        <Info label="Attended Game Masters" value={summary.attended_game_masters_count} />
        <Info label="Absent Game Masters" value={summary.absent_game_masters_count} />
      </Card>
    </div>
  );
}

function ReservationFormModal(props: {
  eventId: number;
  reservation: ReservationGroup | null | 'new';
  onClose: () => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const [form, setForm] = useState(emptyReservation);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const editing = props.reservation && props.reservation !== 'new' ? props.reservation : null;

  useEffect(() => {
    if (!props.reservation) return;
    // Modal form state is reset whenever a different reservation is opened.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setErrors({});
    if (props.reservation === 'new') setForm(emptyReservation);
    else setForm({
      group_name: props.reservation.group_name ?? '',
      contact_name: props.reservation.contact_name ?? '',
      contact_phone: props.reservation.contact_phone ?? '',
      reserved_people_count: String(props.reservation.reserved_people_count ?? 0),
      cost_per_person_syp: String(props.reservation.cost_per_person_syp ?? 0),
      reservation_status: props.reservation.reservation_status ?? 'reserved',
      notes: props.reservation.notes ?? '',
    });
  }, [props.reservation]);

  const mutation = useMutation({
    mutationFn: () => editing
      ? eventApi.updateReservationGroup(editing.id, reservationPayload(form))
      : eventApi.createReservationGroup(props.eventId, reservationPayload(form)),
    onSuccess: props.onSaved,
    onError: (err) => props.onError(extractApiError(err)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.group_name.trim()) nextErrors.group_name = 'Group name is required.';
    if (Number(form.reserved_people_count) <= 0) nextErrors.reserved_people_count = 'People count must be greater than 0.';
    if (Number(form.cost_per_person_syp) < 0) nextErrors.cost_per_person_syp = 'Cost must be 0 or more.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) mutation.mutate();
  };

  return (
    <Modal isOpen={Boolean(props.reservation)} onClose={props.onClose} title={editing ? 'Edit Reservation Group' : 'Add Reservation Group'} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Group Name" value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })} error={errors.group_name} required />
          <Input label="Contact Name" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
          <Input label="Contact Phone" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
          <Input label="Reserved People Count" type="number" min="1" value={form.reserved_people_count} onChange={(e) => setForm({ ...form, reserved_people_count: e.target.value })} error={errors.reserved_people_count} />
          <Input label="Cost Per Person (SYP)" type="number" min="0" value={form.cost_per_person_syp} onChange={(e) => setForm({ ...form, cost_per_person_syp: e.target.value })} error={errors.cost_per_person_syp} />
          <Select label="Reservation Status" value={form.reservation_status} onChange={(e) => setForm({ ...form, reservation_status: e.target.value })} options={reservationStatusOptions} />
        </div>
        <TextArea label="Notes" value={form.notes} onChange={(value) => setForm({ ...form, notes: value })} />
        <div className="flex gap-3">
          <Button type="submit" isLoading={mutation.isPending}>{editing ? 'Update' : 'Create'}</Button>
          <Button type="button" variant="ghost" onClick={props.onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

function ParticipantFormModal(props: {
  eventId: number;
  participant: EventParticipant | null | 'new';
  reservations: ReservationGroup[];
  onClose: () => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const [form, setForm] = useState(emptyParticipant);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const editing = props.participant && props.participant !== 'new' ? props.participant : null;

  useEffect(() => {
    if (!props.participant) return;
    // Modal form state is reset whenever a different participant is opened.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setErrors({});
    if (props.participant === 'new') setForm(emptyParticipant);
    else setForm({
      full_name: props.participant.full_name ?? '',
      phone_number: props.participant.phone_number ?? '',
      gender: props.participant.gender ?? '',
      occupation_type: props.participant.occupation_type ?? '',
      study_or_work_details: props.participant.study_or_work_details ?? '',
      city: props.participant.city ?? '',
      area: props.participant.area ?? '',
      reservation_group_id: props.participant.reservation_group_id ? String(props.participant.reservation_group_id) : '',
      payment_status: props.participant.payment_status ?? 'unpaid',
      paid_amount_syp: String(props.participant.paid_amount_syp ?? 0),
      attended_at: toDatetimeLocal(props.participant.attended_at),
    });
  }, [props.participant]);

  const mutation = useMutation({
    mutationFn: () => editing
      ? eventApi.updateParticipant(editing.id, participantPayload(form))
      : eventApi.createParticipant(props.eventId, participantPayload(form)),
    onSuccess: props.onSaved,
    onError: (err) => props.onError(extractApiError(err)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.full_name.trim()) nextErrors.full_name = 'Full name is required.';
    if (form.payment_status === 'paid' && Number(form.paid_amount_syp) <= 0) nextErrors.paid_amount_syp = 'Paid amount is required for paid participants.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) mutation.mutate();
  };

  return (
    <Modal isOpen={Boolean(props.participant)} onClose={props.onClose} title={editing ? 'Edit Participant' : 'Add Participant'} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} error={errors.full_name} required />
          <Input label="Phone Number" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
          <Select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} options={participantOptions.gender} placeholder="Select gender" />
          <Select label="Occupation" value={form.occupation_type} onChange={(e) => setForm({ ...form, occupation_type: e.target.value })} options={participantOptions.occupation} placeholder="Select occupation" />
          <Input label="Study / Work Details" value={form.study_or_work_details} onChange={(e) => setForm({ ...form, study_or_work_details: e.target.value })} />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          <Select
            label="Reservation Group"
            value={form.reservation_group_id}
            onChange={(e) => setForm({ ...form, reservation_group_id: e.target.value })}
            options={props.reservations.map((group) => ({ value: group.id, label: group.group_name }))}
            placeholder="No group"
          />
          <Select label="Payment Status" value={form.payment_status} onChange={(e) => setForm({ ...form, payment_status: e.target.value })} options={participantOptions.payment} />
          <Input label="Paid Amount (SYP)" type="number" min="0" value={form.paid_amount_syp} onChange={(e) => setForm({ ...form, paid_amount_syp: e.target.value })} error={errors.paid_amount_syp} />
          <Input label="Attended At" type="datetime-local" value={form.attended_at} onChange={(e) => setForm({ ...form, attended_at: e.target.value })} />
        </div>
        <div className="flex gap-3">
          <Button type="submit" isLoading={mutation.isPending}>{editing ? 'Update' : 'Create'}</Button>
          <Button type="button" variant="ghost" onClick={props.onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

function reservationPayload(form: typeof emptyReservation): Partial<ReservationGroup> {
  const payload: Partial<ReservationGroup> = {
    group_name: form.group_name,
    contact_name: form.contact_name || null,
    contact_phone: form.contact_phone || null,
    reserved_people_count: Number(form.reserved_people_count || 0),
    reservation_status: form.reservation_status as ReservationGroup['reservation_status'],
    notes: form.notes || null,
  };
  if (form.cost_per_person_syp !== '') {
    payload.cost_per_person_syp = Number(form.cost_per_person_syp);
  }
  return payload;
}

function participantPayload(form: typeof emptyParticipant): Partial<EventParticipant> {
  return {
    full_name: form.full_name,
    phone_number: form.phone_number || null,
    gender: (form.gender || null) as EventParticipant['gender'],
    occupation_type: (form.occupation_type || null) as EventParticipant['occupation_type'],
    study_or_work_details: form.study_or_work_details || null,
    city: form.city || null,
    area: form.area || null,
    reservation_group_id: form.reservation_group_id ? Number(form.reservation_group_id) : null,
    payment_status: form.payment_status as EventParticipant['payment_status'],
    paid_amount_syp: Number(form.paid_amount_syp || 0),
    attended_at: form.attended_at || null,
  };
}

function StatusBadge({ status }: { status: string }) {
  const badge = eventStatusBadge(status);
  return <Badge className={`${badge.bg} ${badge.text}`}>{badge.label}</Badge>;
}

function CompactBadge({ status }: { status: string }) {
  const badge = compactStatusBadge(status);
  return <Badge className={`${badge.bg} ${badge.text} capitalize`}>{badge.label}</Badge>;
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase text-bgk-textMuted">{label}</p>
      <p className="text-sm text-bgk-text mt-1">{value}</p>
    </div>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-bgk-text">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full px-3 py-2 rounded-lg border border-bgk-border text-bgk-text text-sm focus:outline-none focus:ring-2 focus:ring-bgk-gold focus:border-transparent"
      />
    </label>
  );
}

function assignmentGmId(row: EventGameMasterAssignment): number | null {
  return row.game_master_id ?? row.game_master?.id ?? null;
}

function assignmentName(row: EventGameMasterAssignment): string {
  return row.game_master?.name ?? `GM #${assignmentGmId(row) ?? '-'}`;
}

function toDatetimeLocal(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
