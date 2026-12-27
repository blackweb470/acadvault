import * as React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'error' | 'warning';
}

export function Alert({ variant = 'info', className, children, ...props }: AlertProps) {
  const styles = {
    info: 'border-indigo-200/80 bg-indigo-50/70 text-indigo-950',
    success: 'border-emerald-200/80 bg-emerald-50/70 text-emerald-950',
    error: 'border-rose-200/80 bg-rose-50/70 text-rose-950',
    warning: 'border-amber-200/80 bg-amber-50/70 text-amber-950',
  }[variant];

  const iconStyles = {
    info: 'text-indigo-600',
    success: 'text-emerald-600',
    error: 'text-rose-600',
    warning: 'text-amber-600',
  }[variant];

  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'error' || variant === 'warning' ? AlertCircle : Info;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.02)]',
        styles,
        className
      )}
      {...props}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconStyles)} />
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  );
}
