'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<'mentor' | 'student'>('student');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name, role } } });
    setBusy(false);
    if (error) { setError(error.message); return; }
    if (data.session) router.push('/dashboard');
    else setNotice('Account created. Check your email to confirm it, then sign in.');
  }

  return (
    <main className="min-h-screen grid place-items-center p-5">
      <form onSubmit={submit} className="panel w-full max-w-md p-7 space-y-4">
        <Link href="/" className="text-blue-400">← MentorSpace</Link>
        <h1 className="text-3xl font-bold">Create account</h1>
        <p className="text-slate-400">Choose the role you will use on the platform.</p>
        <label className="block text-sm">Full name
          <input className="field mt-2" required value={name} onChange={e => setName(e.target.value)} />
        </label>
        <label className="block text-sm">Email
          <input className="field mt-2" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm">Password (at least 8 characters)
          <span className="relative block mt-2">
            <input className="field" style={{ paddingRight: 44 }} type={show ? 'text' : 'password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        <label className="block text-sm">Register as
          <select className="field mt-2" value={role} onChange={e => setRole(e.target.value as 'mentor' | 'student')}>
            <option value="student">Student</option>
            <option value="mentor">Mentor</option>
          </select>
        </label>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {notice && <p className="text-green-400 text-sm">{notice}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
        <p className="text-sm text-slate-400">Already registered? <Link className="text-blue-400" href="/login">Sign in</Link></p>
      </form>
    </main>
  );
}