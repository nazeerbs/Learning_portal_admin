import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function Home() {
  const store = await cookies();                  // Next 15: await cookies()
  const authed = store.get('auth')?.value === '1';
  redirect(authed ? '/dashboard' : '/login');
}
