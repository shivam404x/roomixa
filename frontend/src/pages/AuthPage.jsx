import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  Phone,
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  KeyRound,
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

  const smsOtpEnabledInEnv = !import.meta.env.PROD || import.meta.env.VITE_ENABLE_SMS_OTP === 'true';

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
      : smsOtpEnabledInEnv
      ? 'otp'
      : 'login');

  const initialMode =
    resolvedMode === 'otp' && !smsOtpEnabledInEnv ? 'login' : resolvedMode;

  const [authMethod, setAuthMethod] = useState(
    initialMode === 'otp' ? 'otp' : 'email'
  );
  const [mode, setMode] = useState(initialMode);

  // Mobile OTP state
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [devOtpPreview, setDevOtpPreview] = useState('');

  // Email / Password state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [devInfo, setDevInfo] = useState(null);
  const [verifyState, setVerifyState] = useState({ status: 'idle', message: '' });

  useEffect(() => {
    const nextMode = resolvedMode === 'otp' && !smsOtpEnabledInEnv ? 'login' : resolvedMode;
    setMode(nextMode);
    if (nextMode === 'signup' || nextMode === 'forgot' || nextMode === 'reset' || nextMode === 'login') {
      setAuthMethod('email');
    }
  }, [resolvedMode, smsOtpEnabledInEnv]);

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

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setDevOtpPreview('');
    try {
      const { data } = await authApi.requestOtp(phone);
      setOtpSent(true);
      if (data.devOtp) setDevOtpPreview(data.devOtp);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.verifyOtp(phone, otpCode);
      setSession(data.token, data.user);
      toast.success('Mobile verified! Welcome to ROOMIXA.');
      navigate(data.user.onboardingCompleted ? '/room-transfer' : '/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setDevInfo(null);
    try {
      if (mode === 'login' || mode === 'otp') {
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

        {/* Right Login / OTP Form */}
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
                onClick={() => {
                  setAuthMethod('otp');
                  setMode('otp');
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  authMethod === 'otp'
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                Mobile OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setMode('login');
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  authMethod === 'email' && mode !== 'signup'
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                Email Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setMode('signup');
                }}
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

          {authMethod === 'otp' && mode !== 'forgot' && mode !== 'reset' ? (
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {otpSent ? 'Verify 5-digit OTP' : 'Enter Mobile Number'}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {otpSent
                  ? `We sent a 5-digit verification code to +91 ${phone.replace(/\D/g, '').slice(-10)}.`
                  : 'We will send a 5-digit SMS verification code to get started for free.'}
              </p>

              {!smsOtpEnabledInEnv && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                  <p className="font-semibold">
                    Live SMS OTP requires a paid SMS gateway (`SMS_PROVIDER_API_KEY`). Use free{' '}
                    <strong>Email Login</strong> or <strong>Sign Up</strong> right away!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod('email');
                      setMode('signup');
                    }}
                    className="mt-2 font-bold text-brand-700 underline dark:text-brand-300"
                  >
                    Switch to Free Email Sign Up →
                  </button>
                </div>
              )}

              {!otpSent ? (
                <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
                  <div className="flex items-center overflow-hidden rounded-full border border-slate-300 bg-white px-4 focus-within:border-brand-600 dark:border-slate-700 dark:bg-slate-800">
                    <Phone className="mr-2 h-4 w-4 text-brand-600" />
                    <span className="mr-2 border-r border-slate-200 pr-2 text-sm font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="98765 43210"
                      className="w-full bg-transparent py-3 text-sm font-semibold tracking-wide focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || phone.length < 10}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-3.5 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-700"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Get OTP <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                  {devOtpPreview && (
                    <div className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs text-brand-800 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-200">
                      <strong>Demo OTP Preview:</strong> Use code{' '}
                      <button
                        type="button"
                        onClick={() => setOtpCode(devOtpPreview)}
                        className="font-extrabold underline"
                      >
                        {devOtpPreview}
                      </button>{' '}
                      (click to autofill)
                    </div>
                  )}

                  <div className="relative">
                    <KeyRound className="absolute left-4 top-3.5 h-4 w-4 text-brand-600" />
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 5-digit OTP"
                      className="w-full rounded-full border border-slate-300 bg-white py-3 pl-11 pr-4 text-center text-base font-extrabold tracking-[0.4em] focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otpCode.length !== 5}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 py-3.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Verify & Continue
                  </button>

                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                      }}
                      className="hover:text-brand-600"
                    >
                      Change number
                    </button>
                    <button type="button" onClick={handleRequestOtp} className="text-brand-600">
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {mode === 'signup' && 'Create your free account'}
                {(mode === 'login' || mode === 'otp') && 'Sign in with email'}
                {mode === 'forgot' && 'Reset your password'}
                {mode === 'reset' && 'Set a new password'}
              </h1>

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
                      placeholder="Email Address"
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
                  {(mode === 'login' || mode === 'otp') && 'Sign In'}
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
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mt-6">
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                <span className="bg-white px-3 text-xs font-medium text-slate-400 dark:bg-slate-900">
                  OR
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
                  />
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 px-4 py-2 text-center text-xs text-slate-500">
                    Google Sign-In activates when <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> is configured.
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
