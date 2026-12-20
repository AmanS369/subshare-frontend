import React from 'react';
import { cn } from '@/utils/cn';

export function LoadingSkeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <LoadingSkeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <LoadingSkeleton className="h-64 rounded-xl" />
    </div>
  );
}
