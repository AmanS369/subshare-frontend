import React from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { LedgerEntry } from '@/types';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate } from '@/utils/format';
import { Card } from './Card';

export function TransactionList({
  entries,
  currency = 'INR',
}: {
  entries: LedgerEntry[];
  currency?: string;
}) {
  if (entries.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-slate-500">
        No ledger transactions recorded yet.
      </Card>
    );
  }

  return (
    <Card className="divide-y divide-slate-100">
      {entries.map((entry) => {
        const isContribution = entry.entryType === 'CONTRIBUTION';
        return (
          <div key={entry.id} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                  isContribution
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-rose-50 text-rose-600'
                )}
              >
                {isContribution ? (
                  <ArrowDownLeft className="h-4 w-4" />
                ) : (
                  <ArrowUpRight className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{entry.description}</p>
                <p className="text-xs text-slate-500">
                  {formatDate(entry.entryDate)} • {entry.userName}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p
                className={cn(
                  'text-sm font-semibold tabular-nums',
                  isContribution ? 'text-emerald-600' : 'text-rose-600'
                )}
              >
                {isContribution ? '+' : '-'}
                {formatCurrency(entry.amount, currency)}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Bal {formatCurrency(entry.runningBalance, currency)}
              </p>
            </div>
          </div>
        );
      })}
    </Card>
  );
}
