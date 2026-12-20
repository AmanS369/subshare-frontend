'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  CreditCard,
  Plus,
  Users,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card, DashboardCard } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { GroupCard } from '@/components/ui/GroupCard';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { financialService, UserDashboardData } from '@/services/financial.service';
import { groupService } from '@/services/group.service';
import { GroupSummary } from '@/types';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate } from '@/utils/format';

export default function DashboardPage() {
  const { showToast } = useToast();
  const [dashboard, setDashboard] = useState<UserDashboardData | null>(null);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([financialService.getUserDashboard(), groupService.list()])
      .then(([dash, grps]) => {
        setDashboard(dash);
        setGroups(grps);
      })
      .catch((err) => {
        showToast({
          title: 'Failed to load dashboard',
          description: extractApiErrorMessage(err),
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <AppShell title="Dashboard">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Financial Overview</h2>
              <p className="text-sm text-slate-500">
                Track your shared subscriptions, collections, and upcoming renewals.
              </p>
            </div>
            <Link href="/groups/new">
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4" />
                New group
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <DashboardCard
              title="Active Groups"
              value={dashboard?.activeGroups ?? 0}
              icon={<Users className="h-5 w-5" />}
            />
            <DashboardCard
              title="Subscriptions"
              value={dashboard?.activeSubscriptions ?? 0}
              icon={<CreditCard className="h-5 w-5" />}
            />
            <DashboardCard
              title="Monthly Collected"
              value={formatCurrency(dashboard?.totalMonthlyContributions ?? 0)}
              icon={<Wallet className="h-5 w-5" />}
            />
            <DashboardCard
              title="Pending Dues"
              value={formatCurrency(dashboard?.pendingPayments ?? 0)}
              icon={<Clock className="h-5 w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">Upcoming Renewals</h3>
                <Link
                  href="/subscriptions"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {!dashboard?.upcomingRenewals.length ? (
                <EmptyState
                  title="No active renewals"
                  description="Create a subscription inside a group to track monthly renewal dates."
                />
              ) : (
                <Card className="divide-y divide-slate-100">
                  {dashboard.upcomingRenewals.map((item) => (
                    <Link
                      key={item.id}
                      href={`/subscriptions/${item.id}`}
                      className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500 truncate">{item.groupName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-slate-900 tabular-nums">
                          {formatCurrency(item.monthlyCost, item.currency)}
                        </p>
                        <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3 w-3" /> Day {item.billingDay}
                        </p>
                      </div>
                    </Link>
                  ))}
                </Card>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="text-base font-semibold text-slate-900">Recent Transactions</h3>
              {!dashboard?.recentTransactions.length ? (
                <EmptyState
                  title="No transactions yet"
                  description="Recorded member payments and subscription expenses will appear here."
                />
              ) : (
                <Card className="divide-y divide-slate-100">
                  {dashboard.recentTransactions.map((tx) => {
                    const isContrib = tx.entryType === 'CONTRIBUTION';
                    return (
                      <Link
                        key={tx.id}
                        href={`/subscriptions/${tx.subscriptionId}`}
                        className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                              isContrib
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-rose-50 text-rose-600'
                            )}
                          >
                            {isContrib ? (
                              <ArrowDownLeft className="h-4 w-4" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {tx.description}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {tx.subscriptionName} • {formatDate(tx.entryDate)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'text-sm font-semibold tabular-nums shrink-0',
                            isContrib ? 'text-emerald-600' : 'text-rose-600'
                          )}
                        >
                          {isContrib ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </span>
                      </Link>
                    );
                  })}
                </Card>
              )}
            </section>
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Your Groups</h3>
              <Link
                href="/groups"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Manage groups <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {groups.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No groups yet"
                description="Create a group or join one with an invitation code to start sharing subscriptions."
                action={
                  <Link href="/groups/new">
                    <Button>Create group</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.slice(0, 4).map((g) => (
                  <GroupCard key={g.id} group={g} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
