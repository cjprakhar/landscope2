import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, UserPlus } from 'lucide-react';
import AuthShell from '../components/layout/AuthShell';
import { Spinner } from '../components/common/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';

const RULES = [
  { test: (p) => p.length >= 8, label: 'At least 8 characters' },
  { test: (p) => /[A-Za-z]/.test(p), label: 'Contains a letter' },
  { test: (p) => /\d/.test(p), label: 'Contains a number' },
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

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const field = (id, label, type, autoComplete) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} type={type} autoComplete={autoComplete} className="input" value={form[id]} onChange={set(id)} aria-invalid={!!errors[id]} />
      {errors[id] && <p className="field-error">{errors[id]}</p>}
    </div>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save favourites and compare localities side by side."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-teal-700 hover:underline">Log in</Link></>}
    >
      {serverError && (
        <p className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" /> {serverError}
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-4">
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Password', 'password', 'new-password')}
        <ul className="grid grid-cols-1 gap-1 text-xs sm:grid-cols-3">
          {RULES.map((r) => {
            const ok = r.test(form.password);
            return (
              <li key={r.label} className={`flex items-center gap-1 ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>
                <Check className="h-3.5 w-3.5" /> {r.label}
              </li>
            );
          })}
        </ul>
        {field('confirmPassword', 'Confirm password', 'password', 'new-password')}
        <button type="submit" className="btn-primary w-full py-3" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />} Create account
        </button>
      </form>
    </AuthShell>
  );
}
