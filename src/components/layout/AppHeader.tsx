'use client';

import React from 'react';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { MemberAvatar } from '@/components/ui/MemberAvatar';

export function AppHeader({ title }: { title?: string }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 md:hidden">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
            S
          </span>
          <span className="font-bold text-slate-900 tracking-tight">SubShare</span>
        </Link>
        {title && (
          <h1 className="hidden md:block text-lg font-bold tracking-tight text-slate-900 truncate">
            {title}
          </h1>
        )}
      </div>

      {user && (
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/profile"
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors min-h-[44px]"
          >
            <MemberAvatar name={user.fullName} src={user.avatarUrl} size="sm" />
            <span className="hidden sm:inline font-semibold max-w-[150px] truncate text-slate-800">
              {user.fullName}
            </span>
          </Link>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Sign out"
            className="inline-flex items-center justify-center rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors min-h-[44px] min-w-[44px]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  );
}
