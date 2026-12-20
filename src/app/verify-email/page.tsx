import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Card className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Account ready</h1>
          <p className="text-sm text-slate-600">
            Email verification is not required. You can sign in directly to your SubShare account.
          </p>
          <Link href="/login" className="block">
            <Button fullWidth>Continue to sign in</Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
