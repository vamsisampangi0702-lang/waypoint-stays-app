import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <h1 className="font-display text-3xl mb-2">Welcome back</h1>
      <p className="text-slate mb-8">Log in to book a stay or manage your listings.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />
        </label>
        <label className="block border border-ink/15 rounded-sm px-4 py-3">
          <span className="block text-[10px] font-mono uppercase text-slate">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />
        </label>

        {error && <p className="text-rust text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink text-paper font-semibold py-3 rounded-full hover:bg-brass hover:text-ink transition-colors disabled:opacity-60"
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <div className="mt-6 p-4 bg-paperDim rounded-sm text-xs font-mono text-slate space-y-1">
        <p className="uppercase tracking-wide text-slate/70 mb-1">Demo accounts</p>
        <p>guest@waypoint.test / password123 (guest)</p>
        <p>mara@waypoint.test / password123 (host)</p>
      </div>

      <p className="text-sm text-slate mt-6">
        New here?{' '}
        <Link to="/signup" className="text-brassDark font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
