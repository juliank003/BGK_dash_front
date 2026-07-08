import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import { extractApiError } from '../../hooks/useApi';
import type { Cafe } from '../../types';

const SETTING_LABELS: Record<string, string> = {
  cafe_name:          'Cafe Name',
  shift_start_before: 'Shift Start Window Before (minutes)',
  shift_start_after:  'Shift Start Window After (minutes)',
  hourly_rate:        'Default Hourly Rate',
  currency:           'Currency Code',
  timezone:           'Timezone',
};

export function SettingsPage() {
  const qc = useQueryClient();
  const { toasts, toast, removeToast } = useToast();
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});
  const [cafeForm, setCafeForm] = useState({
    name: '',
    location: '',
    status: 'active' as Cafe['status'],
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => adminApi.getSettings().then((r) => r.data.data ?? {}),
  });

  const { data: cafes, isLoading: isLoadingCafes } = useQuery({
    queryKey: ['admin-cafes'],
    queryFn: () => adminApi.getAdminCafes().then((r) => r.data.data ?? []),
  });

  useEffect(() => {
    // Editable settings are initialized from the API response, then changed locally before save.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (settings) setLocalSettings(settings as Record<string, string>);
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: () => adminApi.updateSettings(localSettings),
    onSuccess: () => toast('Settings saved successfully.', 'success'),
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const createCafeMutation = useMutation({
    mutationFn: () => adminApi.createCafe({
      name: cafeForm.name.trim(),
      location: cafeForm.location.trim() || null,
      status: cafeForm.status,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-cafes'] });
      qc.invalidateQueries({ queryKey: ['cafes'] });
      toast('Cafe added.', 'success');
      setCafeForm({ name: '', location: '', status: 'active' });
    },
    onError: (err) => toast(extractApiError(err), 'error'),
  });

  const canCreateCafe = Boolean(cafeForm.name.trim());

  if (isLoading) return <div className="p-8 text-center text-bgk-textMuted">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div>
        <h2 className="text-xl font-bold text-bgk-text">System Settings</h2>
        <p className="text-sm text-bgk-textMuted">Configure operational parameters for BGK</p>
      </div>

      <Card>
        <h3 className="font-bold text-bgk-text mb-4">General Settings</h3>
        <div className="space-y-4">
          {Object.entries(SETTING_LABELS).map(([key, label]) => (
            <Input
              key={key}
              label={label}
              value={localSettings[key] ?? ''}
              onChange={(e) => setLocalSettings({ ...localSettings, [key]: e.target.value })}
            />
          ))}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => updateMutation.mutate()} isLoading={updateMutation.isPending}>
          Save Settings
        </Button>
      </div>

      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-bgk-text">Cafes</h3>
            <p className="text-sm text-bgk-textMuted">Add cafe locations available across duties, owners, and reports.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Cafe Name"
            value={cafeForm.name}
            onChange={(e) => setCafeForm({ ...cafeForm, name: e.target.value })}
            placeholder="e.g. BGK Main"
            required
          />
          <Input
            label="Location"
            value={cafeForm.location}
            onChange={(e) => setCafeForm({ ...cafeForm, location: e.target.value })}
            placeholder="e.g. Downtown"
          />
          <Select
            label="Status"
            value={cafeForm.status}
            onChange={(e) => setCafeForm({ ...cafeForm, status: e.target.value as Cafe['status'] })}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>

        <div className="flex justify-end mt-4">
          <Button
            onClick={() => createCafeMutation.mutate()}
            isLoading={createCafeMutation.isPending}
            disabled={!canCreateCafe}
          >
            Add Cafe
          </Button>
        </div>

        <div className="mt-6 border-t border-bgk-border pt-4">
          <h4 className="text-sm font-semibold text-bgk-text mb-3">Current Cafes</h4>
          {isLoadingCafes ? (
            <p className="text-sm text-bgk-textMuted">Loading cafes...</p>
          ) : !cafes || cafes.length === 0 ? (
            <p className="text-sm text-bgk-textMuted">No cafes found.</p>
          ) : (
            <div className="divide-y divide-bgk-border rounded-lg border border-bgk-border overflow-hidden">
              {cafes.map((cafe) => (
                <div key={cafe.id} className="flex items-center justify-between gap-4 p-3 bg-white">
                  <div>
                    <p className="text-sm font-medium text-bgk-text">{cafe.name}</p>
                    <p className="text-xs text-bgk-textMuted">{cafe.location || 'No location'}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cafe.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                    {cafe.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
