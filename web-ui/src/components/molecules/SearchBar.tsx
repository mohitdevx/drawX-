import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search...' }: SearchBarProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 focus-within:border-sky-500/70">
      <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="text-slate-500 hover:text-slate-200 cursor-pointer"
          aria-label="Clear search"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
