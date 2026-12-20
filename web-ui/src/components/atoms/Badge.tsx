import type { ReactNode } from 'react';

interface BadgeProps {
  tone?: 'neutral' | 'success' | 'info' | 'warn';
  children: ReactNode;
  className?: string;
}

const TONE_MAP = {
  neutral: 'bg-slate-800/90 text-slate-300 border-slate-700',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  info: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  warn: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
