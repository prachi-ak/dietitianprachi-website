import { getAllBookings } from '@/lib/bookings';
import AdminClient from './AdminClient';
import { adminLogin } from './actions';
import { isAdminConfigured } from '@/lib/adminSession';
import { isSignedIn } from '@/lib/adminAuth';
import AdminShell from './AdminShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title:  'Admin | Dietitian Prachi',
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  password: 'Incorrect password. Please try again.',
  attempts: 'Too many attempts. Please try again in 15 minutes.',
  setup:    'Admin access is not set up. Set ADMIN_PASSWORD to a strong password.',
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!(await isSignedIn())) {
    const { error } = await searchParams;
    return <AdminLogin error={ERRORS[isAdminConfigured() ? error ?? '' : 'setup']} />;
  }

  const bookings = await getAllBookings();

  return (
    <AdminShell active="bookings" title="Booking Dashboard">
      <AdminClient bookings={bookings} />
    </AdminShell>
  );
}

function AdminLogin({ error }: { error?: string }) {
  return (
    <main className="min-h-screen bg-sage-50 flex items-center justify-center px-6">
      <div className="bg-white border border-sage-100 rounded-lg p-8 w-full max-w-sm">
        <h1 className="font-serif text-sage-800 text-xl mb-6 text-center">Admin Access</h1>
        {error && (
          <p role="alert" className="font-sans text-sm text-red-700 mb-4 text-center">
            {error}
          </p>
        )}
        <form action={adminLogin}>
          <label htmlFor="password" className="font-sans text-xs text-sage-600 uppercase tracking-widest block mb-1.5">
            Password
          </label>
          <input
            id="password"
            type="password"
            name="password"
            className="w-full border border-sage-200 rounded px-4 py-2.5 text-sm font-sans text-sage-800 bg-white focus:outline-none focus:border-sage-400 mb-4"
            autoComplete="current-password"
          />
          <button type="submit" className="btn-primary w-full text-center text-sm py-2.5">
            Sign In
          </button>
        </form>
      </div>
    </main>
  );
}
