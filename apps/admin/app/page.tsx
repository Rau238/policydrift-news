import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAdminSessionToken } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default function AdminRootPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('pd_admin')?.value?.trim();
  if (verifyAdminSessionToken(token)) {
    redirect('/dashboard');
  }
  redirect('/login');
}
