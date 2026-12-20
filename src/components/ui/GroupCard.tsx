import React from 'react';
import Link from 'next/link';
import { ChevronRight, CreditCard, Users } from 'lucide-react';
import { GroupSummary } from '@/types';
import { Card } from './Card';

export function GroupCard({ group }: { group: GroupSummary }) {
  return (
    <Link href={`/groups/${group.id}`} className="block group">
      <Card className="p-4 sm:p-5 transition-all hover:border-indigo-200 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                {group.name}
              </h3>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 capitalize">
                {group.role}
              </span>
            </div>
            {group.description && (
              <p className="mt-1 text-sm text-slate-500 line-clamp-1">{group.description}</p>
            )}
          </div>
          <ChevronRight className="h-5 w-5 text-slate-400 shrink-0 group-hover:text-indigo-600 transition-colors" />
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="h-3.5 w-3.5 text-slate-400" />
            {group.subscriptionCount}{' '}
            {group.subscriptionCount === 1 ? 'subscription' : 'subscriptions'}
          </span>
        </div>
      </Card>
    </Link>
  );
}
