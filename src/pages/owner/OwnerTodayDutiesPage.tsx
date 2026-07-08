import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '../../api/ownerApi';
import { Card } from '../../components/ui/Card';
import { ToastContainer } from '../../components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import { OwnerDutyList } from './OwnerDutyList';
import { OwnerCafeSelector } from './OwnerCafeSelector';

export function OwnerTodayDutiesPage() {
  const { toasts, toast, removeToast } = useToast();
  const [cafeId, setCafeId] = useState('');
  const params = cafeId ? { cafe_id: cafeId } : undefined;
  const { data: duties, isLoading, isError } = useQuery({
    queryKey: ['owner-today-duties', cafeId],
    queryFn: () => ownerApi.getOwnerTodayDuties(params).then((r) => r.data.data ?? []),
  });

  return (
    <div className="space-y-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div>
        <h2 className="text-xl font-bold text-bgk-text">Today&apos;s GM Duties</h2>
        <p className="text-sm text-bgk-textMuted">Verify duty starts and completions for your cafe.</p>
      </div>

      <Card>
        <div className="max-w-sm">
          <OwnerCafeSelector value={cafeId} onChange={setCafeId} />
        </div>
      </Card>

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-bgk-red">Unable to load today&apos;s duties. Please try again.</p>
        </Card>
      )}

      <Card padding={false}>
        <OwnerDutyList
          duties={duties ?? []}
          isLoading={isLoading}
          emptyMessage={cafeId ? 'No GM duties scheduled for this cafe today.' : 'No GM duties scheduled for today.'}
          onSuccess={(message) => toast(message, 'success')}
          onError={(message) => toast(message, 'error')}
        />
      </Card>
    </div>
  );
}
