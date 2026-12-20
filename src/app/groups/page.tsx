'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, UserPlus, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormField, Input } from '@/components/ui/FormField';
import { GroupCard } from '@/components/ui/GroupCard';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { groupService } from '@/services/group.service';
import { GroupSummary } from '@/types';

export default function GroupsPage() {
  const { showToast } = useToast();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      const data = await groupService.list();
      setGroups(data);
    } catch (err) {
      showToast({
        title: 'Failed to load groups',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoining(true);
    try {
      await groupService.join(joinCode.trim());
      setJoinCode('');
      showToast({ title: 'Joined group successfully', variant: 'success' });
      await loadGroups();
    } catch (err) {
      showToast({
        title: 'Could not join group',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setJoining(false);
    }
  };

  return (
    <AppShell title="Groups">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Your Groups</h2>
            <p className="text-sm text-slate-500">
              Organize shared subscriptions by family, flatmates, or teams.
            </p>
          </div>
          <Link href="/groups/new">
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Create group
            </Button>
          </Link>
        </div>

        <Card className="p-4 sm:p-5">
          <form onSubmit={handleJoin} className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <FormField label="Join with invitation code" htmlFor="join-code">
                <Input
                  id="join-code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Enter 8-character code (e.g. A1B2C3D4)"
                />
              </FormField>
            </div>
            <Button type="submit" variant="secondary" loading={joining} className="sm:w-auto">
              <UserPlus className="h-4 w-4" />
              Join group
            </Button>
          </form>
        </Card>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <LoadingSkeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No groups yet"
            description="Create a group for your family or friends, or join an existing one with an invitation code."
            action={
              <Link href="/groups/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  Create your first group
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
