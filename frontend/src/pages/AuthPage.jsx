import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  Mail,
  Lock,
  User,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function AuthPage({ mode: propMode }) {
  const location = useLocation();
  const params = useParams();
  const navigate = useNavigate();
  const { setSession, refreshMe } = useAuth();
  const toast = useToast();

  const resolvedMode =
    propMode ||
    (location.pathname.includes('signup')
      ? 'signup'
      : location.pathname.includes('forgot-password')
      ? 'forgot'
      : location.pathname.includes('reset-password')
      ? 'reset'
      : location.pathname.includes('verify-email')
      ? 'verify'
      : 'login');

  const [mode, setMode] = useState(resolvedMode);

  // Email / Gmail & Password state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [devInfo, setDevInfo] = useState(null);
  const [verifyState, setVerifyState] = useState({ status: 'idle', message: '' });

  useEffect(() => {
    setMode(resolvedMode);
  }, [resolvedMode]);

  useEffect(() => {
    if (mode === 'verify' && params.token) {
      setVerifyState({ status: 'loading', message: 'Verifying your email...' });
      authApi
        .verifyEmail(params.token)
        .then((res) => {
          setVerifyState({ status: 'success', message: res.data.message });
          refreshMe();
        })
        .catch((err) => {
          setVerifyState({
            status: 'error',
            message: err.response?.data?.message || 'Verification failed.',
          });
        });
    }
  }, [mode, params.token, refreshMe]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setDevInfo(null);
    try {
      if (mode === 'login') {
        const { data } = await authApi.login({ email, password });
        setSession(data.token, data.user);
        toast.success(`Welcome back, ${data.user.fullName.split(' ')[0]}!`);
        navigate(data.user.onboardingCompleted ? '/dashboard' : '/onboarding');
      } else if (mode === 'signup') {
        const { data } = await authApi.register({ fullName, email, password });
        setSession(data.token, data.user);
        toast.success('Account created! Let us set up your student/flatmate profile.');
        navigate('/onboarding');
      } else if (mode === 'forgot') {
        const { data } = await authApi.forgotPassword(email);
        toast.success(data.message);
        if (data.devResetToken) setDevInfo({ type: 'reset', token: data.devResetToken });
      } else if (mode === 'reset') {
        const { data } = await authApi.resetPassword({ token: params.token, password });
        toast.success(data.message);
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const { data } = await authApi.google(credentialResponse.credential);
      setSession(data.token, data.user);
      toast.success(`Signed in with Google as ${data.user.fullName}`);
      navigate(data.user.onboardingCompleted ? '/dashboard' : '/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google authentication failed.');
    }
  };

  const fillDemoUser = (demoEmail, demoPass) => {
    setAuthMethod('email');
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  if (mode === 'verify') {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
          {verifyState.status === 'loading' ? (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-600" />
          ) : (
            <CheckCircle2
              className={`mx-auto h-12 w-12 ${
                verifyState.status === 'success' ? 'text-brand-600' : 'text-rose-500'
              }`}
            />
          )}
          <h2 className="mt-4 text-xl font-bold">{verifyState.message || 'Email Verification'}</h2>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continue to ROOMIXA <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-8 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft lg:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
        {/* Left White-and-Emerald Avatar Illustration Panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#f3fcf7] via-white to-emerald-50/90 p-8 lg:flex dark:from-slate-900 dark:via-slate-900 dark:to-brand-950">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" /> 100% Free Forever
            </span>
            <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
              ₹0 Brokerage
            </span>
          </div>

          {/* Roommates Avatar Illustration Centerpiece */}
          <div className="my-5 overflow-hidden rounded-2xl border border-brand-200/80 bg-[#f3fcf7] shadow-card dark:border-brand-800/70">
            <img
              src="/login-roommates-avatar.jpg"
              alt="Friendly Indian students and professionals looking for roommates on ROOMIXA"
              className="h-72 w-full object-cover object-top"
            />
            <div className="flex items-center justify-between gap-2 border-t border-brand-100 bg-white/95 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/95">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <GraduationCap className="h-4 w-4 text-brand-600" />
                Verified Roommates &amp; Transfers
              </span>
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200/90 bg-white/85 p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <p className="font-bold text-slate-700 dark:text-slate-200">Quick Demo Logins:</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemoUser('aarav.sharma@roomixa.in', 'Roomixa@123')}
                className="rounded-lg bg-brand-50 px-3 py-1.5 font-semibold text-brand-700 transition hover:bg-brand-100"
              >
                Demo Student / User
              </button>
              <button
                type="button"
                onClick={() => fillDemoUser('admin@roomixa.in', 'Admin@123')}
                className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                Demo Admin
              </button>
            </div>
          </div>
        </div>

        {/* Right Email / Gmail Login Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          {/* Mobile-only Roommates Avatar Banner */}
          <div className="mb-5 overflow-hidden rounded-2xl border border-brand-200 bg-[#f3fcf7] lg:hidden dark:border-brand-800">
            <img
              src="/login-roommates-avatar.jpg"
              alt="ROOMIXA roommates community"
              className="h-36 w-full object-cover object-top"
            />
          </div>

          {/* Brand Pill Header */}
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/login-roommates-avatar.jpg"
                alt="ROOMIXA avatar"
                className="h-10 w-10 rounded-full border-2 border-brand-200 object-cover object-top shadow-sm"
              />
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  ROOM<span className="text-brand-600">IXA</span>
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Find Your Roommate • Transfer Your Room
                </p>
              </div>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              100% Free
            </span>
          </div>
          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mb-6 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  mode === 'login'
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                Email / Gmail Login
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  mode === 'signup'
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {mode === 'signup' && 'Create your free account'}
              {mode === 'login' && 'Sign in with Email / Gmail'}
              {mode === 'forgot' && 'Reset your password'}
              {mode === 'reset' && 'Set a new password'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {mode === 'signup' && 'Join free with your Gmail or email address.'}
              {mode === 'login' && 'Use your Gmail / email account or continue with Google below.'}
              {mode === 'forgot' && 'Enter your registered email to receive a password reset link.'}
              {mode === 'reset' && 'Choose a strong new password for your ROOMIXA account.'}
            </p>

            <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}

              {mode !== 'reset' && (
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email / Gmail Address (e.g. name@gmail.com)"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}

              {mode !== 'forgot' && (
                <div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'reset' ? 'New Password' : 'Password'}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  {mode === 'login' && (
                    <div className="mt-1.5 text-right">
                      <Link
                        to="/forgot-password"
                        className="text-xs font-semibold text-brand-600 hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'signup' && 'Create Free Account'}
                {mode === 'login' && 'Sign In with Email / Gmail'}
                {mode === 'forgot' && 'Send Reset Link'}
                {mode === 'reset' && 'Update Password'}
              </button>
            </form>

            {devInfo?.type === 'reset' && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <Link to={`/reset-password/${devInfo.token}`} className="font-bold underline">
                  Click here to open your reset password page →
                </Link>
              </div>
            )}
          </div>

          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mt-6">
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                <span className="bg-white px-3 text-xs font-medium text-slate-400 dark:bg-slate-900">
                  OR CONTINUE WITH GMAIL
                </span>
              </div>
              <div className="mt-4 flex justify-center">
                {GOOGLE_CLIENT_ID ? (
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => toast.error('Google Sign-In failed.')}
                    theme="outline"
                    shape="pill"
                    width="340"
                    text="continue_with"
                  />
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-2 text-center text-xs text-slate-500">
                    1-click Google / Gmail Sign-In activates when <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> is configured on Vercel. You can use Email / Gmail + Password right above!
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
