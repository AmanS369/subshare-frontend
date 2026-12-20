import React from 'react';
import { cn } from '@/utils/cn';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_1px_2px_rgba(15,23,42,0.02)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { label: string; positive?: boolean };
  className?: string;
}) {
  return (
    <Card className={cn('p-4 sm:p-5 transition-all duration-150 hover:border-slate-300/90', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            {icon}
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-slate-600 truncate font-medium">{subtitle}</span>}
          {trend && (
            <span
              className={cn(
                'font-semibold',
                trend.positive ? 'text-emerald-600' : 'text-amber-600'
              )}
            >
              {trend.label}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
