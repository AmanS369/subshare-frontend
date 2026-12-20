'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, Trash2, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormField';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { useToast } from '@/components/ui/ToastNotification';
import { useAuth } from '@/hooks/useAuth';
import { extractApiErrorMessage } from '@/lib/api';
import { authService } from '@/services/auth.service';
import { formatDate } from '@/utils/format';

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (user?.fullName) {
      setFullName(user.fullName);
    }
  }, [user?.fullName]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      showToast({
        title: 'Unsupported file format',
        description: 'Please upload a JPEG, PNG, or WebP image.',
        variant: 'error',
      });
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      showToast({
        title: 'File too large',
        description: 'Profile picture must be 2 MB or smaller.',
        variant: 'error',
      });
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploadingAvatar(true);

    try {
      const updated = await authService.uploadAvatar(file);
      setUser(updated);
      setPreviewUrl(null);
      showToast({ title: 'Profile picture updated', variant: 'success' });
    } catch (err) {
      setPreviewUrl(null);
      showToast({
        title: 'Upload failed',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      const updated = await authService.removeAvatar();
      setUser(updated);
      setPreviewUrl(null);
      showToast({ title: 'Profile picture removed', variant: 'success' });
    } catch (err) {
      showToast({
        title: 'Could not remove picture',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSaving(true);
    try {
      const updated = await authService.updateMe(fullName.trim());
      setUser(updated);
      showToast({ title: 'Profile updated', variant: 'success' });
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: extractApiErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const activeAvatarSrc = previewUrl || user?.avatarUrl;

  return (
    <AppShell title="Profile & Settings">
      <div className="max-w-xl space-y-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Account Settings</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage your profile photo, display name, and active session.
          </p>
        </div>

        <Card className="p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
            <div className="relative self-start">
              <MemberAvatar
                name={user?.fullName || 'User'}
                src={activeAvatarSrc}
                size="xl"
              />
              {uploadingAvatar ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/50 text-white">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change profile picture"
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md ring-2 ring-white hover:bg-indigo-700 transition-colors"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div>
                <h3 className="text-base font-bold text-slate-900 truncate">{user?.fullName}</h3>
                <p className="text-sm text-slate-600 truncate">{user?.email}</p>
                {user?.createdAt && (
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    Member since {formatDate(user.createdAt)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {user?.avatarUrl ? 'Replace photo' : 'Upload photo'}
                </Button>
                {user?.avatarUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploadingAvatar}
                    onClick={handleRemoveAvatar}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                JPEG, PNG, or WebP up to 2 MB.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <FormField label="Full name" htmlFor="profile-name" required>
              <Input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </FormField>
            <FormField label="Email address" htmlFor="profile-email">
              <Input id="profile-email" value={user?.email || ''} disabled />
            </FormField>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
              <Button type="button" variant="outline" onClick={logout}>
                Sign out
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
