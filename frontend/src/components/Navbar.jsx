import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-ink text-paper sticky top-0 z-30 border-b border-paper/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
            <circle cx="13" cy="13" r="12" stroke="#C08A2E" strokeWidth="1.5" />
            <path d="M13 6L15.2 11.3L20.5 13L15.2 14.7L13 20L10.8 14.7L5.5 13L10.8 11.3L13 6Z" fill="#C08A2E" />
          </svg>
          <span className="font-display text-xl tracking-tight">Waypoint</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="hover:text-brass transition-colors">Find a stay</Link>
          {user && <Link to="/trips" className="hover:text-brass transition-colors">My trips</Link>}
          {user?.isHost && <Link to="/host" className="hover:text-brass transition-colors">Host dashboard</Link>}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {!user && (
            <>
              <Link to="/login" className="text-sm font-medium hover:text-brass transition-colors">Log in</Link>
              <Link
                to="/signup"
                className="text-sm font-semibold bg-brass text-ink px-4 py-2 rounded-full hover:bg-brassDark hover:text-paper transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-paper/70">Hi, {user.name.split(' ')[0]}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-sm font-medium border border-paper/30 px-3 py-1.5 rounded-full hover:border-brass hover:text-brass transition-colors"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
