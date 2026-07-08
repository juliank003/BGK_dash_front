import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api/adminApi';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../hooks/useToast';
import { ToastContainer } from '../../components/ui/Toast';
import { extractApiError } from '../../hooks/useApi';

const SETTING_LABELS: Record<string, string> = {
  cafe_name:          'Cafe Name',
  shift_start_before: 'Shift Start Window Before (minutes)',
  shift_start_after:  'Shift Start Window After (minutes)',
  hourly_rate:        'Default Hourly Rate',
  currency:           'Currency Code',
  timezone:           'Timezone',
};

export function SettingsPage() {
  const { toasts, toast, removeToast } = useToast();
  const [localSettings, setLocalSettings] = useState<Record<string, string>>({});

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => adminApi.getSettings().then((r) => r.data.data ?? {}),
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

  if (isLoading) return <div className="p-8 text-center text-bgk-textMuted">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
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
    </div>
  );
}
