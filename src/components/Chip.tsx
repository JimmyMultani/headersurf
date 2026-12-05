export interface ChipProps {
  tone?: 'neutral' | 'warn';
  children: string;
}

export default function Chip({ tone = 'neutral', children }: ChipProps) {
  return (
    <span
      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${
        tone === 'warn'
          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
      }`}
    >
      {children}
    </span>
  );
}
