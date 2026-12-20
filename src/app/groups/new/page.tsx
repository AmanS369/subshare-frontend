'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { groupService } from '@/services/group.service';

export default function CreateGroupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast({ title: 'Group name must be at least 2 characters', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const group = await groupService.create({
        name: name.trim(),
        description: description.trim() || null,
      });
      showToast({ title: 'Group created', variant: 'success' });
      router.push(`/groups/${group.id}`);
    } catch (err) {
      showToast({
        title: 'Failed to create group',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Create Group">
      <div className="max-w-lg space-y-5">
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to groups
        </Link>

        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">New Group</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a group to invite members and manage shared subscriptions.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <FormField label="Group name" htmlFor="group-name" required>
              <Input
                id="group-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Family, Flatmates, Office Crew"
                required
              />
            </FormField>

            <FormField label="Description" htmlFor="group-description" hint="Optional">
              <textarea
                id="group-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What subscriptions does this group share?"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
            </FormField>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Link href="/groups">
                <Button type="button" variant="outline" fullWidth>
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={submitting}>
                Create group
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
