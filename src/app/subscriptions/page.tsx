'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CreditCard } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { SubscriptionCard } from '@/components/ui/SubscriptionCard';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { subscriptionService } from '@/services/subscription.service';
import { SubscriptionSummary } from '@/types';

export default function SubscriptionsListPage() {
  const { showToast } = useToast();
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subscriptionService
      .listAll()
      .then(setSubscriptions)
      .catch((err) => {
        showToast({
          title: 'Failed to load subscriptions',
          description: extractApiErrorMessage(err),
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <AppShell title="Subscriptions">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">All Subscriptions</h2>
            <p className="text-sm text-slate-500">
              View and manage recurring plans across all your groups.
            </p>
          </div>
          <Link href="/groups">
            <Button variant="outline" className="w-full sm:w-auto">
              Manage via groups
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3].map((i) => (
              <LoadingSkeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : subscriptions.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No subscriptions yet"
            description="Open a group to add your first shared subscription."
            action={
              <Link href="/groups">
                <Button>Go to groups</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subscriptions.map((sub) => (
              <SubscriptionCard key={sub.id} subscription={sub} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
