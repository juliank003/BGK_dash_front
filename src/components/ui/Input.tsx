import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-bgk-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-3 py-2 rounded-lg border text-bgk-text text-sm focus:outline-none focus:ring-2 focus:ring-bgk-gold focus:border-transparent transition-colors ${
          error ? 'border-bgk-red bg-red-50' : 'border-bgk-border bg-white hover:border-bgk-muted'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-bgk-red">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, className = '', id, ...props }: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-bgk-text">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full px-3 py-2 rounded-lg border text-bgk-text text-sm focus:outline-none focus:ring-2 focus:ring-bgk-gold focus:border-transparent transition-colors ${
          error ? 'border-bgk-red bg-red-50' : 'border-bgk-border bg-white hover:border-bgk-muted'
        } ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-bgk-red">{error}</p>}
    </div>
  );
}
