import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { errorOf } from '../utils/format';
import { loginSchema, registerSchema } from '../schemas';

export default function Auth({ mode }) {
  const { user, login, register } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const isLogin = mode === 'login';
  const { register: field, handleSubmit, clearErrors, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  useEffect(() => { clearErrors(); setErr(''); }, [mode, clearErrors]);

  if (user) return <Navigate to="/" replace />;

  const submit = async (v) => {
    setErr('');
    try {
      if (isLogin) await login(v.email, v.password);
      else await register(v.name, v.email, v.password);
      nav('/');
    } catch (x) {
      setErr(errorOf(x));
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
      <form className="card auth-card" onSubmit={handleSubmit(submit)} noValidate>
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        {!isLogin && <input placeholder="Full name" {...field('name')} />}
        {!isLogin && errors.name && <p className="error">{errors.name.message}</p>}
        <input type="email" placeholder="Email" {...field('email')} />
        {errors.email && <p className="error">{errors.email.message}</p>}
        <input type="password" placeholder="Password (min 6 characters)" {...field('password')} />
        {errors.password && <p className="error">{errors.password.message}</p>}
        {err && <p className="error">{err}</p>}
        <button className="primary wide" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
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