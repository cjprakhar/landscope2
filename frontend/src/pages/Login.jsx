import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Clock, LogIn } from 'lucide-react';
import AuthShell, { PasswordInput } from '../components/layout/AuthShell';
import { Spinner } from '../components/common/ui';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, sessionExpired, clearSessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const e = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      clearSessionExpired();
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Log in to explore, save and compare neighbourhoods."
      footer={<>New to LandScope? <Link to="/register" className="font-semibold text-forest underline-offset-4 hover:underline">Create an account</Link></>}
    >
      {sessionExpired && !serverError && (
        <p className="mb-5 flex items-center gap-2 rounded-[10px] bg-warning-bg px-4 py-3 text-sm text-warning-ink">
          <Clock className="h-4 w-4 shrink-0" /> Your session expired. Please log in again.
        </p>
      )}
      {serverError && (
        <p className="mb-5 flex items-center gap-2 rounded-[10px] bg-danger-bg px-4 py-3 text-sm text-danger-ink" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" /> {serverError}
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="input" value={form.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} />
          {errors.email && <p id="email-error" className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" autoComplete="current-password" value={form.password} onChange={set('password')} invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined} />
          {errors.password && <p id="password-error" className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" className="btn-primary w-full py-3" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : <LogIn className="h-4 w-4" />} {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  );
}
