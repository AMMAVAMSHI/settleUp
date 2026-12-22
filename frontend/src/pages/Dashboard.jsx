import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownLeft, ArrowUpRight, Wallet, Users, Plus, ChevronRight, LayoutDashboard } from 'lucide-react';
import { api } from '../api/client';
import { errorOf, money } from '../utils/format';
import { groupSchema } from '../schemas';

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(groupSchema),
    defaultValues: { name: '' },
  });

  const load = () => api.get('/dashboard').then((r) => setD(r.data)).catch(() => {});
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const create = async (values) => {
    setErr('');
    try { await api.post('/groups', values); reset(); load(); }
    catch (x) { setErr(errorOf(x)); }
  };

  if (!d) return <p className="muted">Loading your dashboard…</p>;
  const net = d.youAreOwed - d.youOwe;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow"><LayoutDashboard size={13} className="eb-icon" />Dashboard</p>
          <h1>Your balances</h1>
          <p className="muted">Live across all of your groups</p>
        </div>
      </div>

      <section className="stats">
        <div className="stat tilt">
          <div className="stat-head"><span className="ico"><ArrowDownLeft size={20} /></span><small>You are owed</small></div>
          <strong className="good-t">{money(d.youAreOwed)}</strong>
        </div>
        <div className="stat tilt">
          <div className="stat-head"><span className="ico soft"><ArrowUpRight size={20} /></span><small>You owe</small></div>
          <strong className="bad-t">{money(d.youOwe)}</strong>
        </div>
        <div className="stat tilt">
          <div className="stat-head"><span className="ico soft"><Wallet size={20} /></span><small>Net across groups</small></div>
          <strong className={net >= 0 ? 'good-t' : 'bad-t'}>{money(net)}</strong>
        </div>
      </section>

      <section className="card">
        <h3>Create a group</h3>
        <form className="row" onSubmit={handleSubmit(create)} noValidate>
          <input placeholder="e.g. Goa trip, Flat 4B, Office lunch" {...register('name')} />
          <button className="primary" disabled={isSubmitting}><Plus size={16} className="btn-icon" />Create group</button>
        </form>
        {errors.name && <p className="error">{errors.name.message}</p>}
        {err && <p className="error">{err}</p>}
      </section>

      <h3 className="section-title">Your groups</h3>
      <div className="grid">
        {d.groups.map((g) => (
          <Link key={g.id} to={`/groups/${g.id}`} className="card group-card tilt">
            <div className="stat-head">
              <span className="ico soft"><Users size={20} /></span>
              <ChevronRight size={18} className="muted chev" />
            </div>
            <h4>{g.name}</h4>
            <p className="muted">{g.memberCount} member{g.memberCount !== 1 ? 's' : ''}</p>
            <span className={`pill ${g.myNet >= 0 ? 'good' : 'bad'}`}>
              {g.myNet >= 0 ? 'you are owed ' : 'you owe '}{money(Math.abs(g.myNet))}
            </span>
          </Link>
        ))}
      </div>
      {d.groups.length === 0 && <p className="muted">No groups yet. Create one above to start splitting.</p>}
    </>
  );
}