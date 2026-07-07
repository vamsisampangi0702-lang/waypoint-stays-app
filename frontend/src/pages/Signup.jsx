import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup(name, email, password, isHost);
      navigate(isHost ? '/host' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-2">Create your account</h1>
      <p className="text-slate mb-8">Book stays, or list your own place to host.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Full name</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Password</span>
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent outline-none text-sm" />
        </label>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={isHost} onChange={(e) => setIsHost(e.target.checked)} className="accent-brass" />
          I want to host stays, not just book them
        </label>

        {error && <p className="text-rust text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink text-paper font-semibold py-3 rounded-full hover:bg-brass hover:text-ink transition-colors disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>

      <p className="text-sm text-slate mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brassDark font-semibold hover:underline">Log in</Link>
      </p>
    </div>
  );
}
