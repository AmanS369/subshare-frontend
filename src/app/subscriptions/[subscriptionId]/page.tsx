'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Plus,
  Receipt,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FinancialSummary } from '@/components/ui/FinancialSummary';
import { FormField, Input } from '@/components/ui/FormField';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { PaymentTracker } from '@/components/ui/PaymentTracker';
import { TransactionList } from '@/components/ui/TransactionList';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/hooks/useAuth';
import { extractApiErrorMessage } from '@/lib/api';
import {
  financialService,
  LedgerResponse,
  SubscriptionDashboardData,
} from '@/services/financial.service';
import { SubscriptionDetail, subscriptionService } from '@/services/subscription.service';
import { BillingCycle, MemberObligation, PaymentRecord } from '@/types';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate, formatMonthYear } from '@/utils/format';

type TabKey = 'tracker' | 'history' | 'ledger';

export default function SubscriptionDetailsPage() {
  const { subscriptionId } = useParams<{ subscriptionId: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [subscription, setSubscription] = useState<SubscriptionDetail | null>(null);
  const [dashboard, setDashboard] = useState<SubscriptionDashboardData | null>(null);
  const [cycles, setCycles] = useState<BillingCycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>('');
  const [obligations, setObligations] = useState<MemberObligation[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('tracker');
  const [loading, setLoading] = useState(true);

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentMemberId, setPaymentMemberId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentNotes, setPaymentNotes] = useState('');
  const [savingPayment, setSavingPayment] = useState(false);

  // Expense modal state
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expenseDesc, setExpenseDesc] = useState('');
  const [savingExpense, setSavingExpense] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [sub, dash, cycList, payRes, ledRes] = await Promise.all([
        subscriptionService.getById(subscriptionId),
        financialService.getSubscriptionDashboard(subscriptionId),
        financialService.listCycles(subscriptionId),
        financialService.listPayments(subscriptionId, 1, 20),
        financialService.getLedger(subscriptionId, 1, 30),
      ]);
      setSubscription(sub);
      setDashboard(dash);
      setCycles(cycList);
      setPayments(payRes.items);
      setLedger(ledRes);

      if (cycList.length > 0) {
        const targetCycleId = selectedCycleId || cycList[0].id;
        setSelectedCycleId(targetCycleId);
        const obs = await financialService.getObligations(subscriptionId, targetCycleId);
        setObligations(obs);
      }
    } catch (err) {
      showToast({
        title: 'Failed to load subscription',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [subscriptionId, selectedCycleId, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCycleChange = async (cycleId: string) => {
    setSelectedCycleId(cycleId);
    try {
      const obs = await financialService.getObligations(subscriptionId, cycleId);
      setObligations(obs);
    } catch (err) {
      showToast({
        title: 'Failed to load cycle obligations',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const openPaymentModalFor = (ob?: MemberObligation) => {
    if (ob) {
      setPaymentMemberId(ob.userId);
      setPaymentAmount(
        ob.outstandingAmount > 0 ? ob.outstandingAmount.toFixed(2) : ob.expectedAmount.toFixed(2)
      );
    } else {
      setPaymentMemberId(user?.id || subscription?.members[0]?.userId || '');
      setPaymentAmount(subscription?.expectedShare ? subscription.expectedShare.toFixed(2) : '');
    }
    setPaymentNotes('');
    setPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number.parseFloat(paymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast({ title: 'Enter a valid payment amount', variant: 'error' });
      return;
    }
    setSavingPayment(true);
    try {
      const result = await financialService.recordPayment(subscriptionId, {
        userId: paymentMemberId || undefined,
        amount: amt,
        paymentDate,
        notes: paymentNotes.trim() || null,
      });
      setPaymentModalOpen(false);
      showToast({
        title: 'Payment recorded',
        description:
          result.allocations.length > 1
            ? `Allocated across ${result.allocations.length} billing cycles.`
            : 'Applied to member obligation.',
        variant: 'success',
      });
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Failed to record payment',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSavingPayment(false);
    }
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number.parseFloat(expenseAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast({ title: 'Enter a valid expense amount', variant: 'error' });
      return;
    }
    setSavingExpense(true);
    try {
      await financialService.recordExpense(subscriptionId, {
        billingCycleId: selectedCycleId || null,
        amount: amt,
        expenseDate,
        description: expenseDesc.trim(),
      });
      setExpenseModalOpen(false);
      setExpenseDesc('');
      showToast({ title: 'Subscription expense recorded', variant: 'success' });
      await loadAll();
    } catch (err) {
      showToast({
        title: 'Failed to record expense',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSavingExpense(false);
    }
  };

  const isOwner = subscription?.ownerId === user?.id;

  return (
    <AppShell title={subscription?.name || 'Subscription'}>
      {loading ? (
        <DashboardSkeleton />
      ) : !subscription ? (
        <EmptyState
          title="Subscription not found"
          description="You may not have access to this subscription."
          action={
            <Link href="/subscriptions">
              <Button variant="outline">Back to subscriptions</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <Link
                href={`/groups/${subscription.groupId}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to group
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                  {subscription.name}
                </h2>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  {formatCurrency(subscription.monthlyCost, subscription.currency)}/
                  {subscription.billingFrequency}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Owner: <strong className="text-slate-700">{subscription.ownerName}</strong> •{' '}
                {subscription.memberCount} members (~
                {formatCurrency(subscription.expectedShare, subscription.currency)} each) • Billing
                day {subscription.billingDay}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => openPaymentModalFor()} className="flex-1 sm:flex-none">
                <Plus className="h-4 w-4" />
                Record payment
              </Button>
              {isOwner && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setExpenseAmount(subscription.monthlyCost.toFixed(2));
                    setExpenseDesc(`${subscription.name} renewal`);
                    setExpenseModalOpen(true);
                  }}
                  className="flex-1 sm:flex-none"
                >
                  <Receipt className="h-4 w-4" />
                  Record expense
                </Button>
              )}
            </div>
          </div>

          {dashboard && (
            <FinancialSummary
              currency={subscription.currency}
              expected={dashboard.totalExpectedContributions}
              collected={dashboard.totalCollectedContributions}
              outstanding={dashboard.outstandingContributions}
              advanceCredits={dashboard.availableAdvanceCredits}
              paidMembers={dashboard.paidMembers}
              pendingMembers={dashboard.pendingMembers}
              closingBalance={dashboard.closingBalance}
            />
          )}

          {/* Participating members chips */}
          <Card className="p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">
              <Users className="h-3.5 w-3.5" />
              Participating Members ({subscription.members.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {subscription.members.map((m) => (
                <div
                  key={m.userId}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-xs font-medium text-slate-700"
                >
                  <MemberAvatar name={m.fullName} src={m.avatarUrl} size="sm" />
                  <span>{m.fullName}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Navigation tabs */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200 pb-px">
            {(
              [
                { key: 'tracker', label: 'Payment Tracker' },
                { key: 'history', label: 'Payments & Advance' },
                { key: 'ledger', label: 'Financial Ledger' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 transition-colors min-h-[44px]',
                  activeTab === tab.key
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'tracker' && (
            <div className="space-y-4">
              {cycles.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>Billing cycle:</span>
                  </div>
                  <select
                    aria-label="Select billing cycle"
                    value={selectedCycleId}
                    onChange={(e) => handleCycleChange(e.target.value)}
                    className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    {cycles.map((c) => (
                      <option key={c.id} value={c.id}>
                        {formatMonthYear(c.cycleMonth)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <PaymentTracker
                obligations={obligations}
                currency={subscription.currency}
                canRecordForOthers={isOwner}
                currentUserId={user?.id}
                onRecordPayment={openPaymentModalFor}
              />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {payments.length === 0 ? (
                <EmptyState
                  icon={<Wallet className="h-6 w-6" />}
                  title="No payments recorded yet"
                  description="Record a member contribution to see payment history and advance allocations."
                />
              ) : (
                <div className="space-y-3">
                  {payments.map((p) => (
                    <Card key={p.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{p.userName}</p>
                          <p className="text-xs text-slate-500">
                            Paid on {formatDate(p.paymentDate)}
                            {p.notes ? ` • ${p.notes}` : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-emerald-700 tabular-nums">
                            {formatCurrency(p.totalAmount, subscription.currency)}
                          </p>
                          {p.unallocatedAmount > 0 && (
                            <p className="text-[11px] font-medium text-indigo-600 tabular-nums">
                              {formatCurrency(p.unallocatedAmount, subscription.currency)} credit
                            </p>
                          )}
                        </div>
                      </div>

                      {p.allocations.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 pt-2.5 border-t border-slate-100">
                          {p.allocations.map((a) => (
                            <span
                              key={a.id}
                              className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 tabular-nums"
                            >
                              {formatMonthYear(a.cycleMonth)}:{' '}
                              {formatCurrency(a.allocatedAmount, subscription.currency)}
                            </span>
                          ))}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ledger' && ledger && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="p-4">
                  <p className="text-xs font-medium text-slate-500">Total Contributions</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-600 tabular-nums">
                    +{formatCurrency(ledger.summary.totalContributions, subscription.currency)}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-medium text-slate-500">Subscription Expenses</p>
                  <p className="mt-1 text-lg font-semibold text-rose-600 tabular-nums">
                    -{formatCurrency(ledger.summary.totalExpenses, subscription.currency)}
                  </p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-medium text-slate-500">Closing Balance</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(ledger.summary.closingBalance, subscription.currency)}
                  </p>
                </Card>
              </div>

              <TransactionList entries={ledger.entries} currency={subscription.currency} />
            </div>
          )}
        </div>
      )}

      {/* Record Payment Drawer/Modal */}
      {paymentModalOpen && subscription && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Record Member Payment</h3>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <FormField label="Member" htmlFor="pay-member" required>
                <select
                  id="pay-member"
                  value={paymentMemberId}
                  onChange={(e) => setPaymentMemberId(e.target.value)}
                  disabled={!isOwner}
                  className="w-full min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 text-base sm:text-sm text-slate-900 disabled:bg-slate-50"
                >
                  {subscription.members.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                label={`Amount (${subscription.currency})`}
                htmlFor="pay-amount"
                hint="Payments exceeding current dues automatically allocate to upcoming months."
                required
              >
                <Input
                  id="pay-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  required
                />
              </FormField>

              <FormField label="Payment date" htmlFor="pay-date" required>
                <Input
                  id="pay-date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  required
                />
              </FormField>

              <FormField label="Notes" htmlFor="pay-notes" hint="Optional">
                <Input
                  id="pay-notes"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g., 3 months advance via UPI"
                />
              </FormField>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPaymentModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={savingPayment}>
                  Save payment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Expense Drawer/Modal */}
      {expenseModalOpen && subscription && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Record Provider Expense</h3>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRecordExpense} className="space-y-4">
              <FormField label="Description" htmlFor="exp-desc" required>
                <Input
                  id="exp-desc"
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  placeholder="e.g., YouTube Premium renewal"
                  required
                />
              </FormField>
              <FormField label={`Amount (${subscription.currency})`} htmlFor="exp-amount" required>
                <Input
                  id="exp-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required
                />
              </FormField>
              <FormField label="Expense date" htmlFor="exp-date" required>
                <Input
                  id="exp-date"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  required
                />
              </FormField>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setExpenseModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={savingExpense}>
                  Save expense
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
