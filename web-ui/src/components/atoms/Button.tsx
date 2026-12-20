import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const VARIANT_CLASSES = {
  primary: 'bg-sky-500 text-slate-950 hover:bg-sky-400 active:bg-sky-600 font-semibold',
  secondary:
    'bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700 active:bg-slate-800',
  ghost: 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100',
  danger: 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25',
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-1 text-xs rounded-md',
  md: 'px-3 py-1.5 text-xs rounded-lg',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 font-medium transition-colors disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
