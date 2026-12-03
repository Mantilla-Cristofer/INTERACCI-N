import type { ReactNode } from 'react';

export function inputClass(hasError: boolean): string {
  return `w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-500/70 transition focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-400 focus:ring-red-200'
      : 'border-linen-300 focus:border-clay-500 focus:ring-clay-100'
  }`;
}

interface FieldProps {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ label, error, className = '', children }: FieldProps) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-sm font-medium text-ink-900">{label}</span>
      {children}
      {error && <span className="text-xs text-red-700">{error}</span>}
    </label>
  );
}
