import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/client.js';
import Spinner from '../components/Spinner.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (admin) return <Navigate to="/dashboard" replace />;

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const a = await login(form.email.trim(), form.password, form.remember);
      toast.success(`Welcome back, ${a.name.split(' ')[0]}!`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(errMsg(err, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  return (
    <div className="flex min-h-screen bg-white supports-[height:1dvh]:min-h-[100dvh]">
      {/* ---------- Left: brand panel ---------- */}
      <aside className="relative hidden w-1/2 flex-col overflow-hidden bg-gradient-to-br from-[#eef2f9] via-[#f7f9fc] to-white px-10 py-10 lg:flex xl:px-12">
        <div className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-navy/10 blur-3xl" />

        <img src="/logo.png" alt="Victora Industries Pvt. Ltd." className="relative h-14 w-auto self-start mix-blend-multiply" />

        <div className="relative flex flex-1 flex-col items-center justify-center text-center">
          <h1 className="text-[40px] font-extrabold tracking-tight text-heading">
            Welcome Back<span className="text-brand">!</span>
          </h1>

          <div className="relative mt-10">
            <div className="absolute -inset-3 rounded-full border-2 border-dashed border-brand/25" />
            <div className="h-64 w-64 overflow-hidden rounded-full shadow-[0_30px_60px_-25px_rgba(13,29,58,.55)] ring-8 ring-white xl:h-80 xl:w-80">
              <img src="/login-visual.webp" alt="" className="h-full w-full object-cover" />
            </div>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-lg">
              IATF 16949 · ISO 9001 · ISO 45001
            </span>
          </div>
        </div>
      </aside>

      {/* ---------- Right: form ---------- */}
      <main className="relative flex w-full flex-col items-center overflow-hidden px-5 pb-6 pt-10 sm:px-6 sm:py-12 lg:w-1/2 lg:justify-center">
        {/* soft brand tint on small screens (the brand panel is hidden there) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#eef2f9] to-white lg:hidden" />
        <div className="pointer-events-none absolute -right-20 -top-16 h-56 w-56 rounded-full bg-brand/10 blur-3xl lg:hidden" />

        <div className="relative my-auto w-full max-w-[460px]">
          <img src="/logo.png" alt="Victora Industries" className="mb-8 h-10 w-auto mix-blend-multiply sm:mb-10 sm:h-12 lg:hidden" />

          <h2 className="text-[28px] font-bold text-heading sm:text-[32px]">Admin Login</h2>
          <p className="mt-2 text-sm text-slate-400 sm:text-[15px]">Enter your credentials to continue</p>

          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
            <div>
              <label htmlFor="email" className="label text-[15px]">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@victoraindustries.com"
                  value={form.email}
                  onChange={set('email')}
                  className={`input h-[52px] pl-12 ${errors.email ? 'input-error' : ''}`}
                />
              </div>
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="label text-[15px]">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  className={`input h-[52px] pl-12 pr-12 ${errors.password ? 'input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-heading"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>

            <label className="flex cursor-pointer select-none items-center gap-3 text-[15px] text-slate-500">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={set('remember')}
                className="h-5 w-5 rounded border-slate-300 accent-brand"
              />
              Remember me
            </label>

            <button type="submit" disabled={submitting} className="btn-primary h-[54px] w-full text-base">
              {submitting ? <Spinner /> : null}
              {submitting ? 'Logging in…' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
