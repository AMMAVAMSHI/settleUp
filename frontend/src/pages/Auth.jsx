import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { errorOf } from '../utils/format';

export default function Auth({ mode }) {
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const isLogin = mode === 'login';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      nav('/');
    } catch (x) {
      setErr(errorOf(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="float-toggle"><ThemeToggle /></div>
      <div className="auth-hero">
        <p className="eyebrow">SettleUp</p>
        <h1>Split bills.<br />Keep friendships.</h1>
        <p className="muted">Track shared expenses, see who owes whom in real time, and settle with the fewest possible payments.</p>
        <div className="mock tilt">
          <div className="mock-top"><span>Goa trip · group pool</span><b>₹9,000</b></div>
          <div className="mock-row"><span className="avatar sm">A</span><span>Aarav put in ₹5,000</span><em className="good-t">+₹3,200</em></div>
          <div className="mock-row"><span className="avatar sm">C</span><span>Chetan pays Aarav</span><em className="bad-t">₹1,800</em></div>
          <div className="bars"><i style={{height:'40%'}}/><i style={{height:'72%'}}/><i style={{height:'55%'}}/><i style={{height:'92%'}}/></div>
        </div>
      </div>
      <form className="card auth-card" onSubmit={submit}>
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        {!isLogin && <input placeholder="Full name" value={form.name} onChange={set('name')} required />}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set('password')} required minLength={isLogin ? 1 : 6} />
        {err && <p className="error">{err}</p>}
        <button className="primary wide" disabled={busy}>
          {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
        </button>
        <p className="muted">
          {isLogin
            ? <>New here? <Link to="/register">Create an account</Link></>
            : <>Already have an account? <Link to="/login">Log in</Link></>}
        </p>
      </form>
    </div>
  );
}
