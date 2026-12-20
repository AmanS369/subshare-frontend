'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Copy,
  CreditCard,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserMinus,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { SubscriptionCard } from '@/components/ui/SubscriptionCard';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/hooks/useAuth';
import { extractApiErrorMessage } from '@/lib/api';
import { GroupDetail, groupService } from '@/services/group.service';
import { subscriptionService } from '@/services/subscription.service';
import { GroupRole, SubscriptionSummary } from '@/types';

export default function GroupDetailsPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [subscriptions, setSubscriptions] = useState<SubscriptionSummary[]>([]);
  const [inviteCode, setInviteCode] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [removeTarget, setRemoveTarget] = useState<{ userId: string; fullName: string } | null>(
    null
  );
  const [removing, setRemoving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [grp, subs] = await Promise.all([
        groupService.getById(groupId),
        subscriptionService.listByGroup(groupId),
      ]);
      setGroup(grp);
      setInviteCode(grp.invitationCode);
      setSubscriptions(subs);
    } catch (err) {
      showToast({
        title: 'Failed to load group',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [groupId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const copyCode = async () => {
    if (!inviteCode) return;
    await navigator.clipboard.writeText(inviteCode);
    showToast({ title: 'Invitation code copied', variant: 'success' });
  };

  const generateNewInvite = async () => {
    try {
      const inv = await groupService.createInvitation(groupId);
      setInviteCode(inv.code);
      showToast({ title: 'New invitation code generated', variant: 'success' });
    } catch (err) {
      showToast({
        title: 'Could not generate code',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const toggleRole = async (userId: string, currentRole: GroupRole) => {
    const nextRole: GroupRole = currentRole === 'admin' ? 'member' : 'admin';
    try {
      await groupService.updateMemberRole(groupId, userId, nextRole);
      showToast({ title: `Role updated to ${nextRole}`, variant: 'success' });
      await loadData();
    } catch (err) {
      showToast({
        title: 'Could not update role',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const handleRemoveMember = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await groupService.removeMember(groupId, removeTarget.userId);
      const isSelf = removeTarget.userId === user?.id;
      setRemoveTarget(null);
      showToast({
        title: isSelf ? 'Left group' : 'Member removed',
        variant: 'success',
      });
      if (isSelf) {
        router.push('/groups');
      } else {
        await loadData();
      }
    } catch (err) {
      showToast({
        title: 'Action failed',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setRemoving(false);
    }
  };

  const isAdmin = group?.role === 'admin';

  return (
    <AppShell title={group?.name || 'Group Details'}>
      {loading ? (
        <div className="space-y-4">
          <LoadingSkeleton className="h-32 rounded-xl" />
          <LoadingSkeleton className="h-64 rounded-xl" />
        </div>
      ) : !group ? (
        <EmptyState
          title="Group not found"
          description="You may not have access to this group."
          action={
            <Link href="/groups">
              <Button variant="outline">Back to groups</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <Link
                href="/groups"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-2"
              >
                <ArrowLeft className="h-4 w-4" />
                All groups
              </Link>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">{group.name}</h2>
              {group.description && (
                <p className="mt-1 text-sm text-slate-500">{group.description}</p>
              )}
            </div>
            {isAdmin && (
              <Link href={`/groups/${groupId}/subscriptions/new`}>
                <Button className="w-full sm:w-auto">
                  <Plus className="h-4 w-4" />
                  Add subscription
                </Button>
              </Link>
            )}
          </div>

          <Card className="p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Group Invitation Code
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-slate-900">
                  {inviteCode}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={copyCode}>
                  <Copy className="h-4 w-4" />
                  Copy code
                </Button>
                {isAdmin && (
                  <Button variant="secondary" size="sm" onClick={generateNewInvite}>
                    <RefreshCw className="h-4 w-4" />
                    New invite
                  </Button>
                )}
              </div>
            </div>
          </Card>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Subscriptions ({subscriptions.length})
              </h3>
            </div>
            {subscriptions.length === 0 ? (
              <EmptyState
                icon={<CreditCard className="h-6 w-6" />}
                title="No subscriptions in this group"
                description="Add a shared subscription like YouTube Premium or Netflix to start tracking splits."
                action={
                  isAdmin ? (
                    <Link href={`/groups/${groupId}/subscriptions/new`}>
                      <Button>
                        <Plus className="h-4 w-4" />
                        Add subscription
                      </Button>
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subscriptions.map((sub) => (
                  <SubscriptionCard key={sub.id} subscription={sub} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              Members ({group.members.length})
            </h3>
            <Card className="divide-y divide-slate-100">
              {group.members.map((member) => {
                const isSelf = member.userId === user?.id;
                return (
                  <div
                    key={member.userId}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar name={member.fullName} src={member.avatarUrl} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {member.fullName} {isSelf && '(You)'}
                          </p>
                          <span
                            className={
                              member.role === 'admin'
                                ? 'rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700'
                                : 'rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600'
                            }
                          >
                            {member.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate">{member.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {isAdmin && !isSelf && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRole(member.userId, member.role)}
                        >
                          <Shield className="h-3.5 w-3.5" />
                          {member.role === 'admin' ? 'Make member' : 'Make admin'}
                        </Button>
                      )}
                      {(isAdmin || isSelf) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() =>
                            setRemoveTarget({ userId: member.userId, fullName: member.fullName })
                          }
                        >
                          {isSelf ? (
                            <>
                              <UserMinus className="h-3.5 w-3.5" /> Leave
                            </>
                          ) : (
                            <>
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </Card>
          </section>

          <ConfirmationDialog
            open={Boolean(removeTarget)}
            title={
              removeTarget?.userId === user?.id ? 'Leave group?' : `Remove ${removeTarget?.fullName}?`
            }
            description={
              removeTarget?.userId === user?.id
                ? 'You will lose access to this group and its subscriptions unless re-invited.'
                : 'This member will be removed from the group. Historical billing records will remain intact.'
            }
            confirmLabel={removeTarget?.userId === user?.id ? 'Leave group' : 'Remove'}
            loading={removing}
            onConfirm={handleRemoveMember}
            onCancel={() => setRemoveTarget(null)}
          />
        </div>
      )}
    </AppShell>
  );
}
