'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { AppHeader } from './AppHeader';
import { MobileNavigation } from './MobileNavigation';
import { Sidebar } from './Sidebar';

export function AppShell({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-8 max-w-6xl mx-auto">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <div className="md:pl-64 flex flex-col min-h-screen">
        <AppHeader title={title} />
        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-7 md:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
      <MobileNavigation />
    </div>
  );
}
