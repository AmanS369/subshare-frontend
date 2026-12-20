'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Check } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormField';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/hooks/useAuth';
import { extractApiErrorMessage } from '@/lib/api';
import { GroupDetail, groupService } from '@/services/group.service';
import { subscriptionService } from '@/services/subscription.service';
import { BillingFrequency } from '@/types';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

export default function CreateSubscriptionPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [monthlyCost, setMonthlyCost] = useState('');
  const [billingFrequency, setBillingFrequency] = useState<BillingFrequency>('monthly');
  const [billingDay, setBillingDay] = useState('1');
  const [ownerId, setOwnerId] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  useEffect(() => {
    groupService
      .getById(groupId)
      .then((grp) => {
        setGroup(grp);
        setOwnerId(user?.id || grp.members[0]?.userId || '');
        setSelectedMembers(grp.members.map((m) => m.userId));
      })
      .catch((err) => {
        showToast({
          title: 'Failed to load group',
          description: extractApiErrorMessage(err),
          variant: 'error',
        });
      })
      .finally(() => setLoading(false));
  }, [groupId, user?.id, showToast]);

  const toggleMember = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const parsedCost = Number.parseFloat(monthlyCost) || 0;
  const perMemberEstimate =
    selectedMembers.length > 0 && parsedCost > 0 ? parsedCost / selectedMembers.length : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMembers.length === 0) {
      showToast({ title: 'Select at least one participating member', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const created = await subscriptionService.create(groupId, {
        name: name.trim(),
        description: description.trim() || null,
        monthlyCost: parsedCost,
        currency: 'INR',
        billingFrequency,
        billingDay: Number.parseInt(billingDay, 10) || 1,
        ownerId,
        memberIds: selectedMembers,
      });
      showToast({ title: 'Subscription created', variant: 'success' });
      router.push(`/subscriptions/${created.id}`);
    } catch (err) {
      showToast({
        title: 'Failed to create subscription',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="New Subscription">
      <div className="max-w-xl space-y-5">
        <Link
          href={`/groups/${groupId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {group?.name || 'group'}
        </Link>

        {loading ? (
          <LoadingSkeleton className="h-96 rounded-xl" />
        ) : (
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Create Subscription</h2>
            <p className="mt-1 text-sm text-slate-500">
              Select who shares this subscription. Only participating members receive billing
              obligations.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <FormField label="Subscription name" htmlFor="sub-name" required>
                <Input
                  id="sub-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., YouTube Premium Family"
                  required
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Monthly cost (INR)" htmlFor="sub-cost" required>
                  <Input
                    id="sub-cost"
                    type="number"
                    step="0.01"
                    min="1"
                    inputMode="decimal"
                    value={monthlyCost}
                    onChange={(e) => setMonthlyCost(e.target.value)}
                    placeholder="299"
                    required
                  />
                </FormField>

                <FormField label="Billing day (1–28)" htmlFor="sub-day" required>
                  <Input
                    id="sub-day"
                    type="number"
                    min="1"
                    max="28"
                    inputMode="numeric"
                    value={billingDay}
                    onChange={(e) => setBillingDay(e.target.value)}
                    required
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Billing frequency" htmlFor="sub-freq">
                  <select
                    id="sub-freq"
                    value={billingFrequency}
                    onChange={(e) => setBillingFrequency(e.target.value as BillingFrequency)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 text-base sm:text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </FormField>

                <FormField label="Subscription owner" htmlFor="sub-owner" required>
                  <select
                    id="sub-owner"
                    value={ownerId}
                    onChange={(e) => setOwnerId(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 text-base sm:text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  >
                    {group?.members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.fullName}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    Participating members ({selectedMembers.length})
                  </span>
                  {perMemberEstimate > 0 && (
                    <span className="text-xs font-medium text-indigo-600 tabular-nums">
                      ~{formatCurrency(perMemberEstimate)} / member
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group?.members.map((m) => {
                    const checked = selectedMembers.includes(m.userId);
                    return (
                      <button
                        key={m.userId}
                        type="button"
                        onClick={() => toggleMember(m.userId)}
                        className={cn(
                          'flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors min-h-[44px]',
                          checked
                            ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <span className="truncate font-medium">{m.fullName}</span>
                        <span
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded border shrink-0',
                            checked
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-300 bg-white'
                          )}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <FormField label="Notes" htmlFor="sub-desc" hint="Optional">
                <Input
                  id="sub-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Family plan, 6 screens"
                />
              </FormField>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <Link href={`/groups/${groupId}`}>
                  <Button type="button" variant="outline" fullWidth>
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" loading={submitting}>
                  Create subscription
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
