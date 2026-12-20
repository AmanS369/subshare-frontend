import Link from 'next/link';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              S
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">SubShare</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm transition-all"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Built for shared subscriptions</span>
            </div>
            <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]">
              Split recurring plans without spreadsheets or awkward reminders.
            </h1>
            <p className="mt-4 text-base sm:text-lg font-medium text-slate-600 leading-relaxed">
              SubShare helps families, flatmates, and teams share subscriptions, track monthly
              contributions, allocate advance payments, and keep a transparent financial ledger.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-[15px] font-semibold text-white hover:bg-indigo-700 shadow-[0_2px_8px_rgba(79,70,229,0.28)] transition-all"
              >
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-[15px] font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all"
              >
                Sign in to workspace
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                Flexible group splits
              </h2>
              <p className="mt-1.5 text-sm font-medium text-slate-600 leading-relaxed">
                Assign only participating members to each plan. Historical billing cycles stay intact
                when membership changes.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <Wallet className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                Advance payment allocation
              </h2>
              <p className="mt-1.5 text-sm font-medium text-slate-600 leading-relaxed">
                Members can pay multiple months upfront. SubShare allocates credits deterministically
                across upcoming cycles.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">
                Transparent financial ledger
              </h2>
              <p className="mt-1.5 text-sm font-medium text-slate-600 leading-relaxed">
                Keep member contributions separate from provider renewal expenses so owners always
                know the exact closing balance.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Example: Family YouTube Premium
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  ₹299/month split across 6 members
                </h3>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  Exact paise-level splits ensure ₹299.00 is accounted for to the last paisa.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Partial payments supported
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Multi-month advance credit
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
