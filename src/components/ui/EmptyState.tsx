interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
}

export function EmptyState({ title = 'No data found', message, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      {icon ? (
        <div className="text-bgk-muted w-12 h-12">{icon}</div>
      ) : (
        <div className="text-4xl">🎲</div>
      )}
      <p className="font-semibold text-bgk-text">{title}</p>
      {message && <p className="text-sm text-bgk-textMuted max-w-xs">{message}</p>}
    </div>
  );
}
