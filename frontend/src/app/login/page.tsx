'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setError(error.message);
    else router.push('/dashboard');
  }

  return (
    <main className="min-h-screen grid place-items-center p-5">
      <form onSubmit={submit} className="panel w-full max-w-md p-7 space-y-4">
        <Link href="/" className="text-blue-400">← MentorSpace</Link>
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-slate-400">Sign in to continue your mentorship.</p>
        <label className="block text-sm">Email
          <input className="field mt-2" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm">Password
          <span className="relative block mt-2">
            <input className="field" style={{ paddingRight: 44 }} type={show ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        <p className="text-sm text-slate-400">New here? <Link className="text-blue-400" href="/register">Create an account</Link></p>
      </form>
    </main>
  );
}