import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '../../api/ownerApi';
import { Select } from '../../components/ui/Input';

interface OwnerCafeSelectorProps {
  value: string;
  onChange: (cafeId: string) => void;
}

export function OwnerCafeSelector({ value, onChange }: OwnerCafeSelectorProps) {
  const { data: cafes, isLoading, isError } = useQuery({
    queryKey: ['owner-cafes'],
    queryFn: () => ownerApi.getOwnerCafes().then((r) => r.data.data ?? []),
  });

  const options = [
    { value: '', label: 'All my cafes' },
    ...(cafes ?? []).map((cafe) => ({
      value: cafe.id,
      label: `${cafe.name}${cafe.location ? ` - ${cafe.location}` : ''}`,
    })),
  ];

  return (
    <div className="space-y-1">
      <Select
        label="Cafe"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={options}
        disabled={isLoading || isError}
      />
      {isLoading && <p className="text-xs text-bgk-textMuted">Loading cafes...</p>}
      {isError && <p className="text-xs text-bgk-red">Failed to load cafes.</p>}
      {!isLoading && !isError && cafes?.length === 0 && (
        <p className="text-xs text-bgk-textMuted">No cafes assigned.</p>
      )}
    </div>
  );
}
