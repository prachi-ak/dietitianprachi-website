'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, SESSION_SECONDS, createSession, isAdminConfigured, isCorrectPassword } from '@/lib/adminSession';
import { clientIp, withinLimit } from '@/lib/rateLimit';

export async function adminLogin(formData: FormData) {
  if (!isAdminConfigured()) redirect('/admin');

  if (!(await withinLimit(`login:ip:${clientIp(await headers())}`, 10, 15 * 60))) {
    redirect('/admin?error=attempts');
  }

  const password = formData.get('password');
  if (typeof password !== 'string' || !isCorrectPassword(password)) {
    redirect('/admin?error=password');
  }

  const cookieStore = await cookies();
  cookieStore.delete('admin_auth'); // older cookie that contained the password
  cookieStore.set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   SESSION_SECONDS,
    path:     '/',
  });
  redirect('/admin');
}

export async function adminLogout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin');
}
