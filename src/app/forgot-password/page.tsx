'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/ToastNotification';
import { extractApiErrorMessage } from '@/lib/api';
import { authService } from '@/services/auth.service';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSent(true);
      setDevToken(res.resetToken ?? null);
      showToast({
        title: 'Reset instructions sent',
        description: res.message,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Request failed',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Card className="p-6">
          <h1 className="text-xl font-semibold text-slate-900">Reset your password</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter your account email and we&apos;ll generate a password reset link.
          </p>
          {sent ? (
            <div className="mt-5 space-y-4">
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                If an account exists for <strong>{email}</strong>, a reset link has been generated.
              </p>
              {devToken && (
                <Link href={`/reset-password?token=${encodeURIComponent(devToken)}`} className="block">
                  <Button fullWidth>Continue to reset password</Button>
                </Link>
              )}
              <Link href="/login" className="block">
                <Button fullWidth variant="outline">
                  Return to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form method="post" onSubmit={handleSubmit} className="mt-5 space-y-4">
              <FormField label="Email address" htmlFor="reset-email" required>
                <Input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aman@example.com"
                  required
                />
              </FormField>
              <Button type="submit" fullWidth loading={loading}>
                Send reset link
              </Button>
              <div className="text-center">
                <Link href="/login" className="text-sm font-medium text-indigo-600 hover:underline">
                  Back to sign in
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
