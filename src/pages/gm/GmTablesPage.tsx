import { useQuery } from '@tanstack/react-query';
import { tableApi } from '../../api/tableApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { tableStatusBadge } from '../../utils/statusHelpers';
import { formatDateTime, formatDuration } from '../../utils/formatDate';
import type { GamingTable } from '../../types';

export function GmTablesPage() {
  const { data: tables, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ['active-tables'],
    queryFn: () => tableApi.getActive().then((r) => r.data.data ?? []),
    refetchInterval: 15000,
  });

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Active Tables</h2>
        <p className="text-sm text-bgk-textMuted">{tables?.length ?? 0} tables currently active</p>
      </div>

      {!tables || tables.length === 0 ? (
        <EmptyState title="No active tables" message="No tables are currently in session." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t: GamingTable) => {
            const elapsed = Math.round((dataUpdatedAt - new Date(t.start_time).getTime()) / 60000);
            const s = tableStatusBadge(t.status);

            return (
              <Card key={t.id}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-bgk-text text-lg">Table {t.table_number}</p>
                    <Badge className={`${s.bg} ${s.text} mt-1`}>{s.label}</Badge>
                  </div>
                  <div className="w-12 h-12 bg-bgk-navy rounded-xl flex items-center justify-center">
                    <span className="text-bgk-gold font-bold text-sm">{t.players_count}P</span>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Started</span>
                    <span className="text-bgk-text">{formatDateTime(t.start_time)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Running</span>
                    <span className="text-bgk-gold font-semibold">{formatDuration(elapsed)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-bgk-textMuted">Games</span>
                    <span className="text-bgk-text text-right max-w-[160px] truncate">
                      {t.board_games?.map((g) => g.name).join(', ') ?? '—'}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
