'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { authService } from '@/services/auth.service';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast({ title: 'Password must be at least 8 characters', variant: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      showToast({ title: 'Passwords do not match', variant: 'error' });
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ token: token.trim(), password });
      showToast({
        title: 'Password updated',
        description: 'Sign in with your new password.',
        variant: 'success',
      });
      router.push('/login');
    } catch (err) {
      showToast({
        title: 'Reset failed',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h1 className="text-xl font-semibold text-slate-900">Set new password</h1>
      <p className="mt-1 text-sm text-slate-500">Enter your reset token and choose a new password.</p>
      <form method="post" onSubmit={handleSubmit} className="mt-5 space-y-4">
        <FormField label="Reset token" htmlFor="reset-token" required>
          <Input
            id="reset-token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste your reset token"
            required
          />
        </FormField>
        <FormField label="New password" htmlFor="new-password" hint="Minimum 8 characters" required>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm-password" required>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </FormField>
        <Button type="submit" fullWidth loading={loading}>
          Reset password
        </Button>
        <div className="text-center">
          <Link href="/login" className="text-sm font-medium text-indigo-600 hover:underline">
            Back to sign in
          </Link>
        </div>
      </form>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Suspense fallback={<Card className="p-6 text-center text-sm text-slate-500">Loading...</Card>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
