import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';
import { dutyStatusBadge } from '../../utils/statusHelpers';
import { formatTime } from '../../utils/formatDate';
import type { Cafe, Duty } from '../../types';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export function DutyCalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [cafeId, setCafeId] = useState('');

  const { data: cafes } = useQuery({
    queryKey: ['admin-cafes'],
    queryFn: () => adminApi.getAdminCafes().then((r) => r.data.data ?? []),
  });

  const { data: duties, isLoading } = useQuery({
    queryKey: ['calendar', year, month, cafeId],
    queryFn: () => adminApi.getCalendar(year, month, cafeId ? { cafe_id: cafeId } : undefined).then((r) => r.data.data ?? []),
  });

  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const getDayDuties = (day: number): Duty[] => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return (duties ?? []).filter((d) => d.duty_date === dateStr);
  };

  const prev = () => { if (month === 1) { setYear(y => y - 1); setMonth(12); } else setMonth(m => m - 1); };
  const next = () => { if (month === 12) { setYear(y => y + 1); setMonth(1); } else setMonth(m => m + 1); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-bgk-text">Duty Calendar</h2>
          <p className="text-sm text-bgk-textMuted">{MONTHS[month - 1]} {year}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={prev}>← Prev</Button>
          <Button variant="ghost" size="sm" onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth() + 1); }}>Today</Button>
          <Button variant="ghost" size="sm" onClick={next}>Next →</Button>
        </div>
      </div>

      <Card>
        <div className="max-w-sm">
          <Select
            label="Cafe"
            value={cafeId}
            onChange={(e) => setCafeId(e.target.value)}
            options={(cafes ?? []).map((c) => ({ value: c.id, label: formatCafeOption(c) }))}
            placeholder="All cafes"
          />
        </div>
      </Card>

      <Card padding={false}>
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-bgk-border">
          {DAYS.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-bgk-textMuted bg-bgk-mainBg">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-24 border-r border-b border-bgk-border bg-gray-50/50" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayDuties = getDayDuties(day);
            const isToday = day === today.getDate() && month === today.getMonth() + 1 && year === today.getFullYear();

            return (
              <div key={day} className={`min-h-24 border-r border-b border-bgk-border p-1 ${isToday ? 'bg-yellow-50' : ''}`}>
                <div className={`text-xs font-semibold mb-1 w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-bgk-gold text-bgk-navy' : 'text-bgk-textMuted'}`}>
                  {day}
                </div>
                <div className="space-y-0.5">
                  {isLoading && day === 1 && <div className="text-xs text-bgk-textMuted">Loading...</div>}
                  {dayDuties.slice(0, 3).map((d) => {
                    const s = dutyStatusBadge(d.status);
                    return (
                      <div
                        key={d.id}
                        className={`text-xs px-1 py-0.5 rounded truncate ${s.bg} ${s.text}`}
                        title={`${d.user?.name ?? 'GM'} - ${d.cafe?.name ?? 'Cafe'} ${formatTime(d.scheduled_start_time)}-${formatTime(d.scheduled_end_time)}`}
                      >
                        {d.user?.name?.split(' ')[0]} · {d.cafe?.name ?? 'Cafe'} · {formatTime(d.scheduled_start_time)}
                      </div>
                    );
                  })}
                  {dayDuties.length > 3 && (
                    <div className="text-xs text-bgk-textMuted px-1">+{dayDuties.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function formatCafeOption(cafe: Cafe) {
  return `${cafe.name}${cafe.location ? ` - ${cafe.location}` : ''}`;
}
