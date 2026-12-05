import type { ReactNode } from 'react';

export interface StatusMessageProps {
  title: string;
  tone?: 'neutral' | 'error';
  children?: ReactNode;
}

export default function StatusMessage({ title, tone = 'neutral', children }: StatusMessageProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center"
    >
      <p
        className={
          tone === 'error'
            ? 'font-semibold text-red-600 dark:text-red-400'
            : 'font-medium text-slate-500 dark:text-slate-400'
        }
      >
        {title}
      </p>
      {children && <div className="text-slate-500 dark:text-slate-400">{children}</div>}
    </div>
  );
}
