import React from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, Users } from 'lucide-react';
import { SubscriptionSummary } from '@/types';
import { formatCurrency } from '@/utils/format';
import { Card } from './Card';

export function SubscriptionCard({ subscription }: { subscription: SubscriptionSummary }) {
  return (
    <Link href={`/subscriptions/${subscription.id}`} className="block group">
      <Card className="p-4 sm:p-5 transition-all hover:border-indigo-200 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                {subscription.name}
              </h3>
              {!subscription.isActive && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                  Inactive
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Owned by <span className="font-medium text-slate-700">{subscription.ownerName}</span>
            </p>
          </div>
          <div className="text-right shrink-0 flex items-center gap-2">
            <div>
              <p className="text-base font-semibold text-slate-900 tabular-nums">
                {formatCurrency(subscription.monthlyCost, subscription.currency)}
              </p>
              <p className="text-[11px] text-slate-500 capitalize">
                /{subscription.billingFrequency}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {subscription.memberCount} sharing • ~
            {formatCurrency(subscription.expectedShare, subscription.currency)}/each
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            Day {subscription.billingDay}
          </span>
        </div>
      </Card>
    </Link>
  );
}
