import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import {
  Home,
  Mail,
  Phone,
  Lock,
  User,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAppMode } from '../utils/appMode';
import { RoomixaLogo } from '../components/common/RoomixaLogo';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || '';

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1 2.4-2.1 3.1l3.4 2.6c2-1.8 3.2-4.6 3.2-7.8 0-.7-.1-1.4-.2-2H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.9 0 5.3-1 7.1-2.6l-3.4-2.6c-.9.6-2.1 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.4v2.8C4.2 19.6 7.8 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M5.9 13.3c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V6.5H2.4C1.7 8 1.3 9.6 1.3 11.3s.4 3.3 1.1 4.8l3.5-2.8z"
      />
      <path
        fill="#4285F4"
        d="M12 4.8c1.6 0 3 .5 4.1 1.6l3.1-3.1C17.3 1.5 14.9.6 12 .6 7.8.6 4.2 3 2.4 6.5l3.5 2.8C6.8 6.7 9.2 4.8 12 4.8z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12z" />
    </svg>
  );
}

function loadFacebookSdk(appId) {
  return new Promise((resolve, reject) => {
    if (window.FB) {
      window.FB.init({ appId, cookie: false, xfbml: false, version: 'v21.0' });
      resolve(window.FB);
      return;
    }

    window.fbAsyncInit = function fbAsyncInit() {
      window.FB.init({ appId, cookie: false, xfbml: false, version: 'v21.0' });
      resolve(window.FB);
    };

    const existingScript = document.getElementById('facebook-jssdk');
    if (existingScript) {
      existingScript.addEventListener('error', () => reject(new Error('Failed to load Facebook SDK')));
      return;
    }

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error('Could not load Facebook Login SDK.'));
    document.body.appendChild(script);
  });
}

function GoogleIconButton({ onAccessToken, onError, disabled, compact = false }) {
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      if (tokenResponse?.access_token) {
        onAccessToken(tokenResponse.access_token);
      } else {
        onError('Google did not return an access token.');
      }
    },
    onError: () => onError('Google Sign-In window closed or failed.'),
  });

  if (compact) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => triggerGoogleLogin()}
        aria-label="Continue with Google"
        className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
      >
        <GoogleIcon />
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => triggerGoogleLogin()}
      className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
    >
      <GoogleIcon />
      Continue with Gmail / Google
    </button>
  );
}

function ConfiguredGoogleButton(props) {
  return <GoogleIconButton {...props} />;
}

export function AuthPage({ mode: propMode, onSkipWelcome }) {
  const location = useLocation();
  const params = useParams();
  const navigate = useNavigate();
  const { setSession, refreshMe } = useAuth();
  const toast = useToast();
  const isApp = useAppMode();
  const isCapacitorShell =
    typeof window !== 'undefined' &&
    (Boolean(window.Capacitor?.isNativePlatform?.()) ||
      /Capacitor/i.test(window.navigator?.userAgent || ''));

  const resolvedMode =
    propMode ||
    (location.pathname.includes('welcome')
      ? 'welcome'
      : location.pathname.includes('signup')
      ? 'signup'
      : location.pathname.includes('forgot-password')
      ? 'forgot'
      : location.pathname.includes('reset-password')
      ? 'reset'
      : location.pathname.includes('verify-email')
      ? 'verify'
      : 'login');

  const [mode, setMode] = useState(resolvedMode);

  // Email / Phone + Password state
  const [appChannel, setAppChannel] = useState('gmail'); // 'gmail' | 'phone'
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState('');
  const [oauthSetupHint, setOauthSetupHint] = useState('');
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
    const usePhoneChannel = isApp && appChannel === 'phone' && mode !== 'forgot' && mode !== 'reset';
    try {
      if (mode === 'login') {
        const rawLoginId = appChannel === 'phone' ? phone : email;
        const payload = { identifier: rawLoginId, password };
        const { data } = await authApi.login(payload);
        setSession(data.token, data.user);
        toast.success(`Welcome back, ${data.user.fullName.split(' ')[0]}!`);
        navigate('/');
      } else if (mode === 'signup') {
        const usePhoneChannel = appChannel === 'phone';
        const payload = usePhoneChannel
          ? { fullName, phone, password, college }
          : { fullName, email, password, college };
        const { data } = await authApi.register(payload);
        setSession(data.token, data.user);
        toast.success('Account created!');
        navigate('/');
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

  const handleGoogleAccessToken = async (accessToken) => {
    setSocialLoading('google');
    try {
      const { data } = await authApi.google({ accessToken });
      setSession(data.token, data.user);
      toast.success(`Signed in with Gmail as ${data.user.fullName}`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gmail / Google authentication failed.');
    } finally {
      setSocialLoading('');
    }
  };

  const handleFacebookClick = async () => {
    if (!FACEBOOK_APP_ID) {
      setOauthSetupHint('facebook');
      toast.info('Add VITE_FACEBOOK_APP_ID on Vercel & FACEBOOK_APP_ID/SECRET on Render to open Facebook Login.');
      return;
    }

    setSocialLoading('facebook');
    try {
      const FB = await loadFacebookSdk(FACEBOOK_APP_ID);
      FB.login(
        async (response) => {
          const accessToken = response?.authResponse?.accessToken;
          if (!accessToken) {
            setSocialLoading('');
            toast.info('Facebook Login cancelled.');
            return;
          }
          try {
            const { data } = await authApi.facebook(accessToken);
            setSession(data.token, data.user);
            toast.success(`Signed in with Facebook as ${data.user.fullName}`);
            navigate('/roommates');
          } catch (err) {
            toast.error(err.response?.data?.message || 'Facebook login failed on server.');
          } finally {
            setSocialLoading('');
          }
        },
        { scope: 'public_profile,email' }
      );
    } catch (err) {
      setSocialLoading('');
      toast.error(err.message || 'Could not open Facebook Login.');
    }
  };

  const fillDemoUser = (demoEmail, demoPass) => {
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
            to={isApp ? '/' : '/dashboard'}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continue to ROOMIXA <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (isApp && mode === 'welcome') {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-6 py-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9458] text-white shadow-md">
          <Home className="h-8 w-8" strokeWidth={2.3} />
        </div>
        <p className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          ROOM<span className="text-[#0D9458]">IXA</span>
        </p>

        <h1 className="mt-8 text-2xl font-extrabold text-slate-900 dark:text-white">
          Welcome Back!
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Find your perfect roommate
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={() => setMode('login')}
            className="w-full rounded-2xl bg-[#0D9458] py-3.5 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className="w-full rounded-2xl border border-[#0D9458]/40 bg-white py-3.5 text-sm font-bold text-[#0D9458] dark:bg-slate-900"
          >
            Sign Up
          </button>
        </div>

        {GOOGLE_CLIENT_ID && !isCapacitorShell && (
          <div className="mt-6">
            <div className="relative mb-3 flex items-center justify-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              <span className="bg-[#F7F9FA] px-2.5 text-[11px] font-semibold text-slate-400 dark:bg-slate-950">
                Or
              </span>
            </div>
            <ConfiguredGoogleButton
              onAccessToken={handleGoogleAccessToken}
              onError={(msg) => toast.error(msg)}
              disabled={Boolean(socialLoading)}
            />
          </div>
        )}
      </div>
    );
  }

  const handleAppleClick = () => {
    toast.info('Sign in with Apple is available on iOS. Please use Email/Phone or Google here.');
  };

  if (mode === 'welcome') {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-white px-6 py-10 text-center dark:bg-slate-950">
        <RoomixaLogo size="lg" showText centered />

        <h1 className="mt-8 text-2xl font-extrabold text-slate-900 dark:text-white">
          Welcome Back!
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Find your perfect roommate
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full rounded-2xl bg-[#0D9458] py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] hover:bg-[#0A7B48]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-[#0D9458] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            Sign Up
          </button>
        </div>

        <div className="mt-7">
          <div className="relative mb-4 flex items-center justify-center">
            <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 dark:bg-slate-950">
              Or Continue with
            </span>
          </div>
          <div className="flex items-center justify-center gap-3">
            {GOOGLE_CLIENT_ID && !isCapacitorShell ? (
              <GoogleIconButton
                compact
                onAccessToken={handleGoogleAccessToken}
                onError={(msg) => toast.error(msg)}
                disabled={Boolean(socialLoading)}
              />
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                aria-label="Continue with Google"
                className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <GoogleIcon />
              </button>
            )}
            <button
              type="button"
              onClick={handleAppleClick}
              aria-label="Continue with Apple"
              className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <AppleIcon />
            </button>
          </div>
        </div>

        {onSkipWelcome && (
          <button
            type="button"
            onClick={onSkipWelcome}
            className="mt-7 text-xs font-bold text-[#0D9458] hover:underline"
          >
            Explore ROOMIXA without login →
          </button>
        )}
      </div>
    );
  }

  if (isApp) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-white px-6 py-8 dark:bg-slate-950">
        <div className="flex flex-col items-center text-center">
          <RoomixaLogo size="lg" showText={false} centered />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
            {mode === 'signup' && 'Create Account'}
            {mode === 'login' && 'Login'}
            {mode === 'forgot' && 'Forgot Password'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'forgot'
              ? 'Enter your registered email address'
              : mode === 'reset'
              ? 'Choose a strong new password'
              : mode === 'signup'
              ? 'Join ROOMIXA today'
              : 'Welcome back!'}
          </p>
        </div>

        <form onSubmit={handleEmailSubmit} className="mt-6 space-y-3.5">
          {mode === 'signup' && (
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium focus:border-[#0D9458] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}

          {mode !== 'reset' &&
            (appChannel === 'phone' && mode !== 'forgot' ? (
              <div className="flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-[#0D9458] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800">
                <span className="border-r border-slate-200 px-3 py-3 text-xs font-extrabold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit Phone Number"
                  className="w-full bg-transparent px-3 py-3 text-sm font-medium focus:outline-none"
                />
              </div>
            ) : (
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type={mode === 'login' ? 'text' : 'email'}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === 'login' ? 'Email Address or Phone' : 'Email Address'}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium focus:border-[#0D9458] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            ))}

          {mode !== 'forgot' && (
            <div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'reset' ? 'New Password' : 'Password'}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium focus:border-[#0D9458] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              {mode === 'login' && (
                <div className="mt-1.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setAppChannel((c) => (c === 'gmail' ? 'phone' : 'gmail'))}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#0D9458]"
                  >
                    {appChannel === 'gmail' ? 'Use Phone Number' : 'Use Email Address'}
                  </button>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-bold text-[#0D9458]"
                  >
                    Forgot Password?
                  </Link>
                </div>
              )}
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="College / University"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium focus:border-[#0D9458] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setAppChannel((c) => (c === 'gmail' ? 'phone' : 'gmail'))}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#0D9458]"
                >
                  {appChannel === 'gmail' ? 'Sign up with Phone Number instead' : 'Sign up with Email instead'}
                </button>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0D9458] py-3.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signup' && 'Sign Up'}
            {mode === 'login' && 'Login'}
            {mode === 'forgot' && 'Send Reset Link'}
            {mode === 'reset' && 'Update Password'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-6">
            <div className="relative mb-4 flex items-center justify-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 dark:bg-slate-950">
                Or Continue with
              </span>
            </div>
            <div className="flex items-center justify-center gap-3">
              {GOOGLE_CLIENT_ID && !isCapacitorShell ? (
                <GoogleIconButton
                  compact
                  onAccessToken={handleGoogleAccessToken}
                  onError={(msg) => toast.error(msg)}
                  disabled={Boolean(socialLoading)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    toast.info(
                      'Google popup is supported in Chrome / browser. In APK, sign in using Email or Phone above.'
                    )
                  }
                  aria-label="Continue with Google"
                  className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <GoogleIcon />
                </button>
              )}
              <button
                type="button"
                onClick={handleAppleClick}
                aria-label="Continue with Apple"
                className="flex h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <AppleIcon />
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 text-center text-xs text-slate-500">
          {mode === 'signup' ? (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-bold text-[#0D9458]"
              >
                Login
              </button>
            </>
          ) : mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="font-bold text-[#0D9458]"
              >
                Sign Up
              </button>
            </>
          ) : (
            <Link to="/login" className="font-bold text-[#0D9458]">
              Back to Login
            </Link>
          )}
        </div>

        {devInfo?.type === 'reset' && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <Link to={`/reset-password/${devInfo.token}`} className="font-bold underline">
              Open reset password page →
            </Link>
          </div>
        )}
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
            <RoomixaLogo size="md" showText showTagline />
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              100% Free
            </span>
          </div>
          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mb-5 space-y-2.5">
              {GOOGLE_CLIENT_ID ? (
                <ConfiguredGoogleButton
                  onAccessToken={handleGoogleAccessToken}
                  onError={(msg) => toast.error(msg)}
                  disabled={Boolean(socialLoading)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOauthSetupHint('google');
                    toast.info(
                      'Direct Gmail popup kholne ke liye Vercel par VITE_GOOGLE_CLIENT_ID aur Render par GOOGLE_CLIENT_ID add karein.'
                    );
                  }}
                  className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                >
                  <GoogleIcon />
                  Continue with Gmail / Google
                </button>
              )}

              <button
                type="button"
                disabled={Boolean(socialLoading)}
                onClick={handleFacebookClick}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#1877F2] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#166FE5] disabled:opacity-60"
              >
                {socialLoading === 'facebook' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FacebookIcon />
                )}
                Continue with Facebook
              </button>

              {oauthSetupHint && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                  {oauthSetupHint === 'google' ? (
                    <p>
                      <strong>1-Click Gmail Popup Setup:</strong> Add{' '}
                      <code className="font-mono">VITE_GOOGLE_CLIENT_ID</code> in Vercel and{' '}
                      <code className="font-mono">GOOGLE_CLIENT_ID</code> (+{' '}
                      <code className="font-mono">MONGODB_URI</code>) in Render. Until then, use{' '}
                      <strong>Email / Gmail + Password</strong> right below!
                    </p>
                  ) : (
                    <p>
                      <strong>Facebook Login Setup:</strong> Add{' '}
                      <code className="font-mono">VITE_FACEBOOK_APP_ID</code> in Vercel and{' '}
                      <code className="font-mono">FACEBOOK_APP_ID</code> +{' '}
                      <code className="font-mono">FACEBOOK_APP_SECRET</code> (+{' '}
                      <code className="font-mono">MONGODB_URI</code>) in Render.
                    </p>
                  )}
                </div>
              )}

              <div className="relative flex items-center justify-center pt-2">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:bg-slate-900">
                  Or use Email &amp; Password
                </span>
              </div>
            </div>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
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
              {mode === 'login' && 'Use Gmail / Google, Facebook, or your email & password.'}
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
        </div>
      </div>
    </div>
  );
}
