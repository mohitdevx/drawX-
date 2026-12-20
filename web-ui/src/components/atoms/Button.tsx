import type { ButtonHTMLAttributes } from 'react';

const variants = {
  primary: 'bg-[#255fea] text-white hover:bg-blue-700 border border-blue-700/40 shadow-xs',
  secondary: 'border border-stroke text-ink bg-panel hover:bg-soft shadow-xs',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-body hover:text-ink hover:bg-soft',
};
export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium leading-[18px] ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
