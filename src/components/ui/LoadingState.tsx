export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 border-4 border-bgk-gold border-t-transparent rounded-full animate-spin" />
      <p className="text-bgk-textMuted text-sm">{message}</p>
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-bgk-gold border-t-transparent rounded-full animate-spin" />
        <p className="text-bgk-textMuted">Loading...</p>
      </div>
    </div>
  );
}
