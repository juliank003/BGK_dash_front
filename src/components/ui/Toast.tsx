import React from 'react';
import type { Toast, ToastType } from '../../hooks/useToast';

const typeStyles: Record<ToastType, string> = {
  success: 'bg-green-50 border-green-400 text-green-800',
  error:   'bg-red-50 border-bgk-red text-bgk-red',
  warning: 'bg-yellow-50 border-yellow-400 text-yellow-800',
  info:    'bg-blue-50 border-blue-400 text-blue-800',
};

const typeIcons: Record<ToastType, string> = {
  success: '✓', error: '✕', warning: '!', info: 'i',
};

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 p-4 rounded-lg border shadow-md animate-in slide-in-from-right ${typeStyles[toast.type]}`}
        >
          <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
            {typeIcons[toast.type]}
          </span>
          <p className="flex-1 text-sm">{toast.message}</p>
          <button onClick={() => onRemove(toast.id)} className="text-current opacity-60 hover:opacity-100 flex-shrink-0">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
