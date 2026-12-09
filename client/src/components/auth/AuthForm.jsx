import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/services/api/endpoints';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

function PasswordField({ label, visible, onToggle, ...inputProps }) {
  return (
    <div className="relative">
      <Input {...inputProps} className="pr-20" label={label} type={visible ? 'text' : 'password'} />
      <button
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-[2.35rem] inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-civic-700 hover:bg-civic-50"
        onClick={onToggle}
        type="button"
      >
        {visible ? <EyeOff aria-hidden="true" size={15} /> : <Eye aria-hidden="true" size={15} />}
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

function getTitle(mode) {
  if (mode === 'register') return 'Create your account';
  if (mode === 'forgot-password') return 'Reset your password';
  if (mode === 'reset-password') return 'Choose a new password';
  return 'Welcome back';
}

export default function AuthForm({
  mode,
  token,
  onModeChange,
  onSuccess,
  showHeading = true,
  showAuthSwitchLinks = true,
  brand,
  className = '',
}) {
  const { login, register } = useAuth();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  useEffect(() => {
    setError('');
    setNotice('');
    setPasswordVisible(false);
  }, [mode]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    let response;
    let submitSucceeded = false;
    try {
      if (mode === 'login') response = await login(values);
      else if (mode === 'register') response = await register(values);
      else if (mode === 'forgot-password') {
        response = await authApi.forgotPassword(values);
        setNotice(response.message);
      } else {
        await authApi.resetPassword(token, values);
      }
      submitSucceeded = true;
    } catch (requestError) {
      setError(requestError.errors?.join(' ') || requestError.message);
    } finally {
      setBusy(false);
    }

    if (!submitSucceeded) return;
    if (mode === 'login' || mode === 'register') onSuccess?.(response.data.user);
    else if (mode === 'reset-password') onSuccess?.();
  };

  return (
    <form className={`space-y-5 ${className}`} onSubmit={submit}>
      {brand}
      {showHeading && (
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-civic-700">
            Your community, connected
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-slate-900">
            {getTitle(mode)}
          </h1>
        </div>
      )}
      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
          {notice}
        </p>
      )}
      {mode === 'register' && (
        <>
          <Input label="Full name" name="fullName" minLength="2" placeholder="Your name" autoComplete="name" required />
          <Input label="Phone number" name="phone" type="tel" placeholder="Phone number" autoComplete="tel" required />
        </>
      )}
      {mode !== 'reset-password' && (
        <Input label="Email address" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
      )}
      {mode !== 'forgot-password' && (
        <PasswordField
          label={mode === 'reset-password' ? 'New password' : 'Password'}
          name="password"
          minLength="8"
          placeholder="At least 8 characters"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          visible={passwordVisible}
          onToggle={() => setPasswordVisible((visible) => !visible)}
          required
        />
      )}
      {(mode === 'register' || mode === 'reset-password') && (
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          minLength="8"
          placeholder="Repeat password"
          autoComplete="new-password"
          visible={passwordVisible}
          onToggle={() => setPasswordVisible((visible) => !visible)}
          required
        />
      )}
      <Button className="w-full" loading={busy}>
        {busy
          ? 'Please wait…'
          : mode === 'register'
            ? 'Create account'
            : mode === 'forgot-password'
              ? 'Send reset link'
              : mode === 'reset-password'
                ? 'Reset password'
                : 'Sign in'}
      </Button>
      {mode === 'login' && onModeChange && (
        <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <button
            className="font-semibold text-civic-700 hover:text-civic-900"
            onClick={() => onModeChange('forgot-password')}
            type="button"
          >
            Forgot password?
          </button>
          {showAuthSwitchLinks && (
            <button
              className="font-semibold text-civic-700 hover:text-civic-900"
              onClick={() => onModeChange('register')}
              type="button"
            >
              Create an account
            </button>
          )}
        </p>
      )}
      {mode === 'register' && showAuthSwitchLinks && onModeChange && (
        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <button
            className="font-semibold text-civic-700 hover:text-civic-900"
            onClick={() => onModeChange('login')}
            type="button"
          >
            Sign in
          </button>
        </p>
      )}
      {mode === 'forgot-password' && onModeChange && (
        <button
          className="text-sm font-semibold text-civic-700 hover:text-civic-900"
          onClick={() => onModeChange('login')}
          type="button"
        >
          Back to sign in
        </button>
      )}
      {mode === 'reset-password' && (
        <Link className="block text-center text-sm font-semibold text-civic-700 hover:text-civic-900" to="/login">
          Back to sign in
        </Link>
      )}
    </form>
  );
}
