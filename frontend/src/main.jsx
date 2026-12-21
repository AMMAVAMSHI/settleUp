import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { ThemeProvider, ThemeToggle } from './theme';
import { initTilt } from './effects';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Group from './pages/Group';
import './styles.css';

function Shell() {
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

function App() {
  return (
    <>
      <div className="orbs" aria-hidden="true"><i /><i /><i /></div>
      <div className="stage">
        <Routes>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route element={<Shell />}>
            <Route index element={<Dashboard />} />
            <Route path="groups/:id" element={<Group />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

initTilt();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
