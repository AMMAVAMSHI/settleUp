import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Wallet, ArrowUpRight, ArrowDownLeft, ArrowRight, Users, Plus, Coins, UserPlus, Receipt, Landmark } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { errorOf, money } from '../utils/format';
import { memberSchema, entrySchema, settleSchema } from '../schemas';

const EPS = 0.005;

export default function Group() {
  const { id } = useParams();
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [flash, setFlash] = useState('');
  const memberForm = useForm({ resolver: zodResolver(memberSchema), defaultValues: { email: '' } });
  const entryForm = useForm({ resolver: zodResolver(entrySchema), defaultValues: { amount: '', note: '' } });
  const settleForm = useForm({ resolver: zodResolver(settleSchema), defaultValues: { toUserId: '', amount: '' } });

  const load = useCallback(
    () => api.get(`/groups/${id}`).then((r) => setD(r.data)).catch((x) => setErr(errorOf(x))),
    [id]
  );
  useEffect(() => {
    load();
    const t = setInterval(load, 6000);
    return () => clearInterval(t);
  }, [load]);

  const run = async (fn, ok) => {
    setErr('');
    try { await fn(); load(); setFlash(ok); setTimeout(() => setFlash(''), 2600); return true; }
    catch (x) { setErr(errorOf(x)); return false; }
  };

  if (!d) return <p className="muted">{err || 'Loading group…'}</p>;

  const members = d.group.members;
  const me = user.id;
  const n = members.length;
  const nm = (uid) => members.find((m) => m.id === uid)?.name ?? 'Unknown';
  const eqShare = n ? d.total / n : 0;
  const mine = d.balances.find((b) => b.user.id === me) || { paid: 0, share: 0, net: 0 };
  const iPay = d.transfers.filter((t) => t.from.id === me);
  const iGet = d.transfers.filter((t) => t.to.id === me);
  const sum = (arr) => arr.reduce((s, t) => s + t.amount, 0);
  const progress = eqShare > 0 ? Math.min(100, (mine.paid / eqShare) * 100) : 0;

  const pay = (toUserId, amount) =>
    run(() => api.post(`/groups/${id}/settlements`, { toUserId, amount: Number(amount) }), 'Payment recorded. Balances updated.');

  const addEntry = async (values) => {
    if (await run(() => api.post(`/groups/${id}/contributions`, values), 'Added. Everyone’s share has been recalculated.'))
      entryForm.reset();
  };

  const invite = async (values) => {
    if (await run(() => api.post(`/groups/${id}/members`, values), 'Member added. Shares updated for everyone.'))
      memberForm.reset();
  };

  const settle = async ({ toUserId, amount }) => {
    if (await pay(toUserId, amount)) settleForm.reset();
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Group</p>
          <h1>{d.group.name}</h1>
          <p className="muted">{n} member{n !== 1 ? 's' : ''} · everyone shares the pool equally</p>
        </div>
        <div>
          <form className="row invite" onSubmit={memberForm.handleSubmit(invite)} noValidate>
            <input type="email" placeholder="Add member by email" {...memberForm.register('email')} />
            <button className="ghost" disabled={memberForm.formState.isSubmitting}><UserPlus size={16} className="btn-icon" />Add member</button>
          </form>
          {memberForm.formState.errors.email && <p className="error">{memberForm.formState.errors.email.message}</p>}
        </div>
      </div>

      {flash && <div className="toast">{flash}</div>}
      {err && <p className="error">{err}</p>}

      <section className="stats">
        <div className="stat tilt">
          <div className="stat-head"><span className="ico"><Coins size={20} /></span><small>Total pooled</small></div>
          <strong>{money(d.total)}</strong>
        </div>
        <div className="stat tilt">
          <div className="stat-head"><span className="ico soft"><Users size={20} /></span><small>Equal share per person</small></div>
          <strong>{money(eqShare)}</strong>
          <p className="stat-sub">Recalculated whenever a member joins or a bill is added</p>
        </div>
        <div className="stat tilt">
          <div className="stat-head"><span className="ico soft"><Wallet size={20} /></span><small>Your balance</small></div>
          <strong className={mine.net >= 0 ? 'good-t' : 'bad-t'}>{money(mine.net)}</strong>
          <p className="stat-sub">{mine.net >= 0 ? 'The group owes you' : 'You owe the group'}</p>
        </div>
      </section>

      <div className="two-col">
        <section className="card tilt">
          <div className="stat-head"><span className="ico"><Receipt size={20} /></span><h3 className="no-mb">Add a bill or money I put in</h3></div>
          <p className="muted small">Add as many entries as you need. The total is split equally across all {n} members when totals are calculated.</p>
          <form onSubmit={entryForm.handleSubmit(addEntry)} className="stack" noValidate>
            <input type="number" step="0.01" placeholder="Amount (₹)" {...entryForm.register('amount')} />
            {entryForm.formState.errors.amount && <p className="error">{entryForm.formState.errors.amount.message}</p>}
            <input placeholder="What was it for? (optional)" {...entryForm.register('note')} />
            <button className="primary" disabled={entryForm.formState.isSubmitting}><Plus size={16} className="btn-icon" />Add to pool</button>
          </form>
        </section>

        <section className="card tilt">
          <div className="stat-head"><span className="ico soft"><Landmark size={20} /></span><h3 className="no-mb">Your breakdown</h3></div>
          <div className="kv"><span><ArrowUpRight size={16} className="kv-icon" />Paid in</span><strong>{money(mine.paid)}</strong></div>
          <div className="kv"><span><Users size={16} className="kv-icon" />Equal share</span><strong>{money(mine.share)}</strong></div>
          <div className="kv"><span><Wallet size={16} className="kv-icon" />After payments</span>
            <strong className={mine.net >= 0 ? 'good-t' : 'bad-t'}>{money(mine.net)}</strong></div>
          <div className="meter"><span style={{ width: `${progress}%` }} /></div>
          <div className="kv"><span><ArrowUpRight size={16} className="kv-icon bad-t" />You will pay</span><strong className="bad-t">{money(sum(iPay))}</strong></div>
          <div className="kv"><span><ArrowDownLeft size={16} className="kv-icon good-t" />You will receive</span><strong className="good-t">{money(sum(iGet))}</strong></div>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>Who pays whom</h3>
          <span className="pill">{d.transfers.length} payment{d.transfers.length !== 1 ? 's' : ''} clear everyone</span>
        </div>
        {d.transfers.length === 0
          ? <p className="muted">Everyone is settled up.</p>
          : <ul className="transfers">
              {d.transfers.map((t, i) => (
                <li key={i}>
                  <span className="pay-line"><b>{nm(t.from.id)}</b><ArrowRight size={15} className="arrow" /><b>{nm(t.to.id)}</b></span>
                  <strong className="amt">{money(t.amount)}</strong>
                  {t.from.id === me
                    ? <button className="primary sm" onClick={() => pay(t.to.id, t.amount)}>Settle up</button>
                    : <span />}
                </li>
              ))}
            </ul>}

        <h4 className="sub">Record a custom payment</h4>
        <form className="row" onSubmit={settleForm.handleSubmit(settle)} noValidate>
          <select {...settleForm.register('toUserId')}>
            <option value="">Pay to…</option>
            {members.filter((m) => m.id !== me).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input type="number" step="0.01" placeholder="Amount" {...settleForm.register('amount')} />
          <button className="ghost" disabled={settleForm.formState.isSubmitting}>Settle up</button>
        </form>
        {Object.entries(settleForm.formState.errors).map(([k, e]) => <p key={k} className="error">{e.message}</p>)}
      </section>

      <section className="card">
        <h3>Equal-split ledger</h3>
        <div className="table-wrap">
          <table className="ledger">
            <thead><tr><th>Member</th><th>Paid in</th><th>Equal share</th><th>After payments</th><th>Status</th></tr></thead>
            <tbody>
              {d.balances.map((b) => {
                const status = b.net > EPS ? 'is owed' : b.net < -EPS ? 'must pay' : 'settled';
                return (
                  <tr key={b.user.id}>
                    <td><span className="avatar sm">{b.user.name[0].toUpperCase()}</span>{b.user.name}{b.user.id === me && <em className="you">you</em>}</td>
                    <td>{money(b.paid)}</td>
                    <td>{money(b.share)}</td>
                    <td className={b.net > EPS ? 'good-t' : b.net < -EPS ? 'bad-t' : 'muted'}><strong>{money(b.net)}</strong></td>
                    <td><span className={`pill ${b.net > EPS ? 'good' : b.net < -EPS ? 'bad' : ''}`}>{status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <h3>Bills and entries</h3>
          {d.expenses.length === 0 && <p className="muted">No entries yet. Add a bill or the money you put in.</p>}
          {d.expenses.map((x) => (
            <div className="row-item" key={x.id}>
              <div>
                <strong>{x.description}</strong>
                <p className="muted">{x.paidBy.name} paid · {new Date(x.createdAt).toLocaleDateString()}</p>
              </div>
              <strong>{money(x.amount)}</strong>
            </div>
          ))}
        </section>
        <section className="card">
          <h3>Payments made</h3>
          {d.settlements.length === 0 && <p className="muted">No payments recorded yet.</p>}
          {d.settlements.map((s) => (
            <div className="row-item" key={s.id}>
              <div>
                <strong>{s.from.name} paid {s.to.name}</strong>
                <p className="muted">{new Date(s.settledAt).toLocaleString()}</p>
              </div>
              <strong className="good-t">{money(s.amount)}</strong>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}