import React from 'react';
import { ObligationStatus } from '@/types';
import { cn } from '@/utils/cn';

const STATUS_STYLES: Record<ObligationStatus, { label: string; classes: string }> = {
  PENDING: {
    label: 'Pending',
    classes: 'bg-slate-100 text-slate-700 ring-slate-200',
  },
  PARTIALLY_PAID: {
    label: 'Partial',
    classes: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  PAID: {
    label: 'Paid',
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  OVERPAID: {
    label: 'Advance',
    classes: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  },
};

export function PaymentStatusBadge({ status }: { status: ObligationStatus }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.PENDING;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        style.classes
      )}
    >
      {style.label}
    </span>
  );
}
