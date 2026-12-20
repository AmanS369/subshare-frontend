'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { MemberObligation } from '@/types';
import { formatCurrency } from '@/utils/format';
import { Button } from './Button';
import { Card } from './Card';
import { MemberAvatar } from './MemberAvatar';
import { PaymentStatusBadge } from './PaymentStatusBadge';

export function PaymentTracker({
  obligations,
  currency = 'INR',
  canRecordForOthers,
  currentUserId,
  onRecordPayment,
}: {
  obligations: MemberObligation[];
  currency?: string;
  canRecordForOthers: boolean;
  currentUserId?: string;
  onRecordPayment: (obligation: MemberObligation) => void;
}) {
  if (obligations.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-slate-500">
        No member obligations for this billing cycle yet.
      </Card>
    );
  }

  return (
    <>
      {/* Mobile-first card layout */}
      <div className="space-y-3 md:hidden">
        {obligations.map((ob) => {
          const canPay = canRecordForOthers || ob.userId === currentUserId;
          return (
            <Card key={ob.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MemberAvatar name={ob.fullName} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{ob.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{ob.email}</p>
                  </div>
                </div>
                <PaymentStatusBadge status={ob.status} />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs">
                <div>
                  <p className="text-slate-500">Expected</p>
                  <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(ob.expectedAmount, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Paid</p>
                  <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums">
                    {formatCurrency(ob.paidAmount, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Due</p>
                  <p className="mt-0.5 font-semibold text-rose-600 tabular-nums">
                    {formatCurrency(ob.outstandingAmount, currency)}
                  </p>
                </div>
              </div>

              {canPay && (
                <div className="mt-3">
                  <Button
                    variant={ob.outstandingAmount > 0 ? 'primary' : 'outline'}
                    size="sm"
                    fullWidth
                    onClick={() => onRecordPayment(ob)}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {ob.outstandingAmount > 0 ? 'Record payment' : 'Add advance'}
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Desktop table layout */}
      <Card className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3 text-right">Expected</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {obligations.map((ob) => {
                const canPay = canRecordForOthers || ob.userId === currentUserId;
                return (
                  <tr key={ob.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <MemberAvatar name={ob.fullName} size="sm" />
                        <div>
                          <p className="font-medium text-slate-900">{ob.fullName}</p>
                          <p className="text-xs text-slate-500">{ob.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {formatCurrency(ob.expectedAmount, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-medium text-emerald-700">
                      {formatCurrency(ob.paidAmount, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-medium text-rose-600">
                      {formatCurrency(ob.outstandingAmount, currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge status={ob.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {canPay && (
                        <Button
                          variant={ob.outstandingAmount > 0 ? 'primary' : 'outline'}
                          size="sm"
                          onClick={() => onRecordPayment(ob)}
                        >
                          {ob.outstandingAmount > 0 ? 'Record payment' : 'Add advance'}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
