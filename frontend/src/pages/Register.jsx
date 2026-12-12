import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, Circle, UserPlus } from 'lucide-react';
import AuthShell, { PasswordInput } from '../components/layout/AuthShell';
import { Spinner } from '../components/common/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';

const RULES = [
  { test: (p) => p.length >= 8, label: '8+ characters' },
  { test: (p) => /[A-Za-z]/.test(p), label: 'A letter' },
  { test: (p) => /\d/.test(p), label: 'A number' },
];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 80) e.name = 'Name must be 2–80 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!RULES.every((r) => r.test(form.password))) e.password = 'Password must be at least 8 characters and include a letter and a number';
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const u = await register({ ...form, name: form.name.trim(), email: form.email.trim() });
      toast.success(`Welcome to LandScope, ${u.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.details) setErrors(err.details);
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const describe = (id) => (errors[id] ? `${id}-error` : undefined);
  const err = (id) => errors[id] && <p id={`${id}-error`} className="field-error">{errors[id]}</p>;

  return (
    <AuthShell
      photo="jayanagar"
      title="Create your account."
      subtitle="Save neighbourhoods and compare them side by side."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-forest underline-offset-4 hover:underline">Log in</Link></>}
    >
      {serverError && (
        <p className="mb-5 flex items-center gap-2 rounded-[10px] bg-danger-bg px-4 py-3 text-sm text-danger-ink" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" /> {serverError}
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" type="text" autoComplete="name" className="input" value={form.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={describe('name')} />
          {err('name')}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" value={form.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={describe('email')} />
          {err('email')}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set('password')} invalid={!!errors.password} aria-describedby={['password-rules', describe('password')].filter(Boolean).join(' ')} />
          <ul id="password-rules" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Password requirements">
            {RULES.map((r) => {
              const ok = r.test(form.password);
              const Icon = ok ? Check : Circle;
              return (
                <li key={r.label} className={`flex items-center gap-1.5 transition-colors ${ok ? 'text-success' : 'text-muted'}`}>
                  <Icon className={ok ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} /> {r.label}
                </li>
              );
            })}
          </ul>
          {err('password')}
        </div>
        <div>
          <label htmlFor="confirmPassword" className="label">Confirm password</label>
          <PasswordInput id="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} invalid={!!errors.confirmPassword} aria-describedby={describe('confirmPassword')} />
          {err('confirmPassword')}
        </div>
        <button type="submit" className="btn-primary w-full py-3" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />} {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
