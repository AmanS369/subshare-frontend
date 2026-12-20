import React from 'react';
import { formatCurrency } from '@/utils/format';
import { Card } from './Card';

export interface FinancialSummaryProps {
  currency?: string;
  expected: number;
  collected: number;
  outstanding: number;
  advanceCredits: number;
  paidMembers: number;
  pendingMembers: number;
  closingBalance: number;
}

export function FinancialSummary({
  currency = 'INR',
  expected,
  collected,
  outstanding,
  advanceCredits,
  paidMembers,
  pendingMembers,
  closingBalance,
}: FinancialSummaryProps) {
  const progress = expected > 0 ? Math.min(100, Math.round((collected / expected) * 100)) : 0;

  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Current Month Collection
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCurrency(collected, currency)}
            </span>
            <span className="text-sm text-slate-500 tabular-nums">
              of {formatCurrency(expected, currency)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
            {paidMembers} paid
          </span>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
            {pendingMembers} pending
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs sm:text-sm">
        <div>
          <p className="text-slate-500">Outstanding</p>
          <p className="mt-0.5 font-semibold text-rose-600 tabular-nums">
            {formatCurrency(outstanding, currency)}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Advance Credits</p>
          <p className="mt-0.5 font-semibold text-indigo-600 tabular-nums">
            {formatCurrency(advanceCredits, currency)}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Net Balance</p>
          <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
            {formatCurrency(closingBalance, currency)}
          </p>
        </div>
      </div>
    </Card>
  );
}
