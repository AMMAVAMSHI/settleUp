import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

export default function AppLayout() {
  const { user, ready, logout } = useAuth();
  const nav = useNavigate();
  if (!ready) return <div className="center muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand"><span className="logo">S</span>SettleUp</Link>
        <div className="who">
          <ThemeToggle />
          <span className="avatar">{user.name[0].toUpperCase()}</span>
          <span className="muted hide-sm">{user.name}</span>
          <button className="ghost" onClick={async () => { await logout(); nav('/login'); }}>Log out</button>
        </div>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
