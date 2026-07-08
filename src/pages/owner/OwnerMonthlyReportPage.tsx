import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '../../api/ownerApi';
import { Button } from '../../components/ui/Button';
import { Card, StatCard } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { DataTable } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatMoney } from '../../utils/formatMoney';
import { OwnerCafeSelector } from './OwnerCafeSelector';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
].map((label, index) => ({ value: index + 1, label }));

export function OwnerMonthlyReportPage() {
  const now = new Date();
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [cafeId, setCafeId] = useState('');
  const [selected, setSelected] = useState({ year: now.getFullYear(), month: now.getMonth() + 1, cafeId: '' });

  const { data: report, isFetching, isError } = useQuery({
    queryKey: ['owner-monthly-report', selected.year, selected.month, selected.cafeId],
    queryFn: () => ownerApi.getOwnerMonthlyReport({
      year: selected.year,
      month: selected.month,
      ...(selected.cafeId ? { cafe_id: selected.cafeId } : {}),
    }).then((r) => r.data.data),
  });

  const dailyRows = report?.daily_revenue_breakdown ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Monthly Report</h2>
        <p className="text-sm text-bgk-textMuted">Monthly revenue, table, player, and duty performance.</p>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="sm:w-72">
            <OwnerCafeSelector value={cafeId} onChange={setCafeId} />
          </div>
          <div className="sm:w-56">
            <Select label="Month" value={month} onChange={(e) => setMonth(e.target.value)} options={months} />
          </div>
          <div className="sm:w-40">
            <Input label="Year" type="number" min="2020" value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <Button
            onClick={() => setSelected({ year: Number(year), month: Number(month), cafeId })}
            isLoading={isFetching}
            disabled={!year || !month}
          >
            Load Report
          </Button>
        </div>
      </Card>

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-bgk-red">Unable to load the monthly report. Please try again.</p>
        </Card>
      )}

      {isFetching && !report ? <LoadingState message="Loading monthly report..." /> : null}

      {!isFetching && !report && !isError ? (
        <Card><EmptyState title="No report data" message="No monthly data found for this cafe/month." /></Card>
      ) : null}

      {report ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard title="Year" value={report.year ?? selected.year} icon={<CalendarIcon />} />
            <StatCard title="Month" value={months[(report.month ?? selected.month) - 1]?.label ?? selected.month} icon={<CalendarIcon />} />
            <StatCard title="Cafe Scope" value={selected.cafeId ? 'Selected cafe' : 'All my cafes'} icon={<TableIcon />} />
            <StatCard title="Total Revenue" value={formatMoney(report.total_revenue)} icon={<MoneyIcon />} accentColor="bg-green-50" />
            <StatCard title="Ended Tables" value={report.total_ended_tables ?? 0} icon={<TableIcon />} />
            <StatCard title="Average Players" value={report.average_players ?? 0} icon={<UsersIcon />} accentColor="bg-purple-50" />
            <StatCard title="Completed Duties" value={report.completed_duties ?? 0} icon={<CheckIcon />} accentColor="bg-purple-50" />
            <StatCard title="Missed Duties" value={report.missed_duties ?? 0} icon={<AlertIcon />} accentColor="bg-red-50" />
          </div>

          <Card padding={false}>
            <div className="p-6 border-b border-bgk-border">
              <h3 className="font-bold text-bgk-text">Daily Revenue Breakdown</h3>
            </div>
            <DataTable
              columns={[
                { key: 'date', header: 'Date' },
                { key: 'revenue', header: 'Revenue', render: (row: { total?: number; revenue?: number }) => formatMoney(row.revenue ?? row.total) },
              ]}
              data={dailyRows}
              keyExtractor={(row) => row.date}
              emptyMessage="No daily revenue recorded for this month."
            />
          </Card>

          <Card>
            <h3 className="font-bold text-bgk-text mb-3">Top Games</h3>
            {report.top_games?.length ? (
              <div className="divide-y divide-bgk-border">
                {report.top_games.map((game) => (
                  <div key={game.id} className="flex justify-between py-3 text-sm">
                    <span className="font-medium text-bgk-text">{game.name}</span>
                    <span className="text-bgk-textMuted">{game.play_count} plays</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No top games" message="No game plays were recorded for this month." />
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}

function CalendarIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3M5 11h14M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>; }
function MoneyIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-2.2 0-4 .9-4 2s1.8 2 4 2 4 .9 4 2-1.8 2-4 2m0-8V6m0 10v2"/></svg>; }
function TableIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function UsersIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5-2.2M9 20H4v-2a3 3 0 015-2.2m8-5.8a3 3 0 11-6 0 3 3 0 016 0z"/></svg>; }
function CheckIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>; }
function AlertIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v4m0 4h.01M10 3h4l8 16H2L10 3z"/></svg>; }
