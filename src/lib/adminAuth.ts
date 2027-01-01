import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, isValidSession } from './adminSession';

export async function isSignedIn(): Promise<boolean> {
  return isValidSession((await cookies()).get(SESSION_COOKIE)?.value);
}

// For admin pages. Server actions must call isSignedIn() themselves.
export async function requireSignIn(): Promise<void> {
  if (!(await isSignedIn())) redirect('/admin');
}
