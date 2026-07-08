type DutyStatus = 'scheduled' | 'started' | 'completed' | 'missed' | 'cancelled';
type TableStatus = 'active' | 'ended' | 'cancelled';
type EventStatus = 'draft' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled';

export function dutyStatusBadge(status: DutyStatus): { bg: string; text: string; label: string } {
  const map: Record<DutyStatus, { bg: string; text: string; label: string }> = {
    scheduled:  { bg: 'bg-gray-100',    text: 'text-gray-700',   label: 'Scheduled' },
    started:    { bg: 'bg-blue-100',    text: 'text-blue-800',   label: 'Started' },
    completed:  { bg: 'bg-purple-100',  text: 'text-purple-800', label: 'Completed' },
    missed:     { bg: 'bg-red-100',     text: 'text-red-700',    label: 'Missed' },
    cancelled:  { bg: 'bg-gray-800',    text: 'text-white',      label: 'Cancelled' },
  };
  return map[status] ?? { bg: 'bg-gray-100', text: 'text-gray-700', label: status };
}

export function tableStatusBadge(status: TableStatus): { bg: string; text: string; label: string } {
  const map: Record<TableStatus, { bg: string; text: string; label: string }> = {
    active: { bg: 'bg-green-100', text: 'text-green-800', label: 'Active' },
    ended:  { bg: 'bg-gray-100',  text: 'text-gray-700',  label: 'Ended' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-700', label: 'Cancelled' },
  };
  return map[status] ?? { bg: 'bg-gray-100', text: 'text-gray-700', label: status };
}

export function shiftLogBadge(result: 'success' | 'failed'): { bg: string; text: string } {
  return result === 'success'
    ? { bg: 'bg-green-100', text: 'text-green-800' }
    : { bg: 'bg-red-100',   text: 'text-red-700' };
}

export function eventStatusBadge(status: EventStatus | string): { bg: string; text: string; label: string } {
  const map: Record<EventStatus, { bg: string; text: string; label: string }> = {
    draft: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Draft' },
    scheduled: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Scheduled' },
    ongoing: { bg: 'bg-green-100', text: 'text-green-800', label: 'Ongoing' },
    completed: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Completed' },
    cancelled: { bg: 'bg-gray-800', text: 'text-white', label: 'Cancelled' },
  };
  return map[status as EventStatus] ?? { bg: 'bg-gray-100', text: 'text-gray-700', label: String(status).replace('_', ' ') };
}

export function compactStatusBadge(status: string): { bg: string; text: string; label: string } {
  const label = status.replace('_', ' ');
  if (['paid', 'arrived', 'attended', 'confirmed'].includes(status)) return { bg: 'bg-green-100', text: 'text-green-800', label };
  if (['unpaid', 'assigned', 'reserved'].includes(status)) return { bg: 'bg-blue-100', text: 'text-blue-800', label };
  if (status === 'free') return { bg: 'bg-yellow-100', text: 'text-yellow-800', label };
  if (['refunded', 'absent', 'no_show', 'cancelled'].includes(status)) return { bg: 'bg-red-100', text: 'text-red-700', label };
  return { bg: 'bg-gray-100', text: 'text-gray-700', label };
}
