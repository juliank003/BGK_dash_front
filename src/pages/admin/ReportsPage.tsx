import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { adminApi } from '../../api/adminApi';
import { Card, StatCard } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatMoney } from '../../utils/formatMoney';
import { formatDuration } from '../../utils/formatDate';
import type { Cafe } from '../../types';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function ReportsPage() {
  const today = new Date();
  const firstOfMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
  const todayStr = today.toISOString().split('T')[0];

  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(todayStr);
  const [cafeId, setCafeId] = useState('');

  const { data: cafes } = useQuery({
    queryKey: ['admin-cafes'],
    queryFn: () => adminApi.getAdminCafes().then((r) => r.data.data ?? []),
  });

  const { data: revenue, isLoading: loadingRevenue } = useQuery({
    queryKey: ['revenue', from, to, cafeId],
    queryFn: () => adminApi.getAdminRevenueReport({ from, to, ...(cafeId ? { cafe_id: cafeId } : {}) }).then((r) => r.data.data),
  });

  const { data: topGames, isLoading: loadingGames } = useQuery({
    queryKey: ['top-games', cafeId],
    queryFn: () => adminApi.getAdminTopGamesReport({ limit: 10, ...(cafeId ? { cafe_id: cafeId } : {}) }).then((r) => r.data.data),
  });

  const { data: tableStats } = useQuery({
    queryKey: ['table-stats', cafeId],
    queryFn: () => adminApi.getAdminTableStatsReport(cafeId ? { cafe_id: cafeId } : undefined).then((r) => r.data.data),
  });

  const dailyData = (revenue?.daily ?? []).map((d: { date: string; total: number }) => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    Revenue: d.total,
  }));

  const monthlyData = (revenue?.monthly ?? []).map((m: { month: number; total: number }) => ({
    month: MONTH_NAMES[m.month - 1],
    Revenue: m.total,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Reports & Analytics</h2>
        <p className="text-sm text-bgk-textMuted">Revenue, top games, and operational stats</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Revenue" value={formatMoney(revenue?.total ?? 0)} icon={<CurrencyIcon />} />
        <StatCard title="Total Tables Served" value={tableStats?.total_tables ?? 0} icon={<TableIcon />} accentColor="bg-blue-50" />
        <StatCard title="Avg Table Duration" value={formatDuration(tableStats?.avg_duration_minutes)} icon={<ClockIcon />} accentColor="bg-green-50" />
      </div>

      {/* Date Filter */}
      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <div className="min-w-56">
            <Select
              label="Cafe"
              value={cafeId}
              onChange={(e) => setCafeId(e.target.value)}
              options={(cafes ?? []).map((c) => ({ value: c.id, label: formatCafeOption(c) }))}
              placeholder="All cafes"
            />
          </div>
        </div>
      </Card>

      {/* Daily Revenue Chart */}
      <Card>
        <h3 className="font-bold text-bgk-text mb-4">Daily Revenue</h3>
        {loadingRevenue ? <LoadingState /> : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
              <Tooltip formatter={(v) => formatMoney(Number(v))} />
              <Bar dataKey="Revenue" fill="#FFC146" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Monthly Revenue Chart */}
      <Card>
        <h3 className="font-bold text-bgk-text mb-4">Monthly Revenue ({today.getFullYear()})</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7280' }} />
            <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
            <Tooltip formatter={(v) => formatMoney(Number(v))} />
            <Line type="monotone" dataKey="Revenue" stroke="#32334C" strokeWidth={2} dot={{ fill: '#FFC146', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Top Games */}
      <Card>
        <h3 className="font-bold text-bgk-text mb-4">Top Played Games</h3>
        {loadingGames ? <LoadingState /> : (
          <div className="space-y-3">
            {(topGames ?? []).slice(0, 10).map((g: { id: number; name: string; category: string | null; play_count: number }, i: number) => (
              <div key={g.id} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-bgk-navy text-bgk-cream text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-bgk-text truncate">{g.name}</p>
                    <span className="text-sm font-bold text-bgk-gold ml-2">{g.play_count}x</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-bgk-gold rounded-full"
                      style={{ width: `${Math.min(100, (g.play_count / ((topGames as typeof g[])?.[0]?.play_count ?? 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function CurrencyIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>; }
function TableIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18M10 3v18M14 3v18"/></svg>; }
function ClockIcon() { return <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" strokeWidth="2"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3"/></svg>; }
function formatCafeOption(cafe: Cafe) {
  return `${cafe.name}${cafe.location ? ` - ${cafe.location}` : ''}`;
}
