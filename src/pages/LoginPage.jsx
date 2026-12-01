import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  CupSoda,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  Clock,
  Heart,
  Zap,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Store,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBestsellerProduct } from '../hooks/useBestsellerProduct';
import SafeImage from '../components/common/SafeImage';

export default function LoginPage() {
  const { login, register, isAuthenticated, user, loading } = useAuth();
  const { bestseller, loading: bestsellerLoading } = useBestsellerProduct();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const redirectTarget = queryParams.get('redirect');

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [showDemoChips, setShowDemoChips] = useState(false);

  const isProduction = import.meta.env.PROD;

  const resolvePostLoginRoute = (loggedInUser) => {
    const role = loggedInUser?.role;
    if (role === 'admin') {
      return redirectTarget || '/admin';
    }
    if (role === 'outlet') {
      if (redirectTarget && redirectTarget.startsWith('/outlet')) {
        return redirectTarget;
      }
      return '/outlet';
    }
    if (
      redirectTarget &&
      !redirectTarget.startsWith('/admin') &&
      !redirectTarget.startsWith('/outlet')
    ) {
      return redirectTarget;
    }
    return '/';
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(resolvePostLoginRoute(user), { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 320);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      if (mode === 'login') {
        const res = await login({ email, password });
        navigate(resolvePostLoginRoute(res.user), { replace: true });
      } else {
        await register({ name, email, phone, password });
        navigate('/', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please verify your credentials.');
      triggerShake();
    }
  };

  const handleQuickFill = (roleType) => {
    setErrorMsg('');
    setMode('login');
    if (roleType === 'admin') {
      setEmail('admin@dreambubbles.com');
      setPassword('admin123');
    } else if (roleType === 'outlet') {
      setEmail('outlet@dreambubbles.com');
      setPassword('outlet123');
    } else {
      setEmail('customer@dreambubbles.com');
      setPassword('customer123');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-8 sm:py-12 px-4 sm:px-6 relative z-10">
      {/* Main Frosted Glass Split Card */}
      <div
        className={`w-full max-w-[940px] glass-card rounded-[28px] overflow-hidden grid grid-cols-1 min-[900px]:grid-cols-12 animate-scale-in ${
          isShaking ? 'shake-error' : ''
        }`}
      >
        {/* LEFT HALF: Warm Smoky Espresso Brand Showcase (Desktop >= 900px) */}
        <div className="hidden min-[900px]:flex min-[900px]:col-span-5 flex-col justify-between p-8 lg:p-10 bg-gradient-to-b from-[#2B1B12]/90 via-[#1D1612]/95 to-[#16120F] border-r border-white/10 relative overflow-hidden">
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-accent/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-accent-amber/15 blur-3xl pointer-events-none" />

          {/* Brand Header */}
          <div className="relative z-10 space-y-2">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-full bg-accent/15 text-accent flex items-center justify-center border border-accent/40">
                <CupSoda className="w-5 h-5" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white font-heading leading-tight">
                Dream <span className="text-accent-amber">Bubbles</span>
              </span>
            </Link>
            <p className="text-accent-amber text-xs font-bold uppercase tracking-wider pl-0.5">
              Good Food • Good Mood!
            </p>
          </div>

          {/* Center Product Showcase */}
          <div className="relative z-10 my-6">
            {bestsellerLoading ? (
              <div className="h-44 rounded-2xl border border-white/10 bg-white/[0.06] animate-pulse" />
            ) : bestseller ? (
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#241E1A]">
                <SafeImage
                  src={bestseller.imageUrl || bestseller.image}
                  alt={bestseller.name}
                  className="w-full h-44 object-cover"
                  iconClassName="w-10 h-10 text-accent-amber/80"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-white font-bold truncate">{bestseller.name}</span>
                  <span className="text-accent-amber font-extrabold bg-black/75 px-2.5 py-0.5 rounded-full border border-accent/35 shrink-0">
                    ₹ {bestseller.price}
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-44 rounded-2xl border border-white/10 bg-white/[0.04] flex flex-col items-center justify-center gap-2 text-center px-4">
                <CupSoda className="w-10 h-10 text-accent-amber" />
                <span className="text-xs text-txt-secondary font-medium">
                  Freshly prepared across Kolkata kitchens
                </span>
              </div>
            )}
          </div>

          {/* Bottom Perks */}
          <div className="relative z-10 space-y-3 pt-3 border-t border-white/10">
            <div className="flex items-center gap-2.5 text-xs text-txt-secondary perk-stagger-1">
              <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center shrink-0 border border-accent/30 text-accent">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">Real-time kitchen order status</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-txt-secondary perk-stagger-2">
              <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center shrink-0 border border-accent/30 text-accent">
                <Heart className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">Save favorite drinks & add-ons</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-txt-secondary perk-stagger-3">
              <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center shrink-0 border border-accent/30 text-accent">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <span className="font-medium">Instant checkout to nearest kitchen</span>
            </div>
          </div>
        </div>

        {/* RIGHT HALF: Frosted Dark Form Panel */}
        <div className="col-span-1 min-[900px]:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {/* Mobile Brand Header */}
          <div className="min-[900px]:hidden flex items-center gap-2.5 mb-5 pb-4 border-b border-white/10">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-accent/15 text-accent flex items-center justify-center border border-accent/35">
                <CupSoda className="w-4 h-4" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-white font-heading block leading-tight">
                  Dream <span className="text-accent-amber">Bubbles</span>
                </span>
                <span className="text-[10px] text-accent-amber font-semibold uppercase tracking-wider">
                  Good Food • Good Mood!
                </span>
              </div>
            </Link>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-white font-heading leading-tight">
              {mode === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-xs sm:text-sm text-txt-secondary">
              {mode === 'login'
                ? 'Sign in to customize and track your orders'
                : 'Join Dream Bubbles for faster orders and saved favorites'}
            </p>
          </div>

          {/* Sliding Flame-Orange Segmented Pill */}
          <div className="relative p-1 glass-pill rounded-full flex items-center my-5">
            <div
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] btn-flame rounded-full transition-transform duration-250 ease-out ${
                mode === 'register' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`relative z-10 w-1/2 py-2 text-xs sm:text-sm font-bold text-center transition-colors ${
                mode === 'login' ? 'text-white' : 'text-txt-secondary hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`relative z-10 w-1/2 py-2 text-xs sm:text-sm font-bold text-center transition-colors ${
                mode === 'register' ? 'text-white' : 'text-txt-secondary hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {/* Error Banner */}
          <div aria-live="polite" className="min-h-[1rem] mb-2">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-2xl bg-danger/15 border border-danger/35 text-xs text-danger flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="register-name" className="block text-xs font-semibold text-txt-secondary">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-txt-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full h-12 pl-11 pr-4 rounded-full glass-pill text-xs sm:text-sm text-white placeholder-txt-muted focus:border-accent focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-txt-secondary">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-txt-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-12 pl-11 pr-4 rounded-full glass-pill text-xs sm:text-sm text-white placeholder-txt-muted focus:border-accent focus:outline-none transition-all"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="register-phone" className="block text-xs font-semibold text-txt-secondary">
                  Phone number (WhatsApp)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-txt-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-12 pl-11 pr-4 rounded-full glass-pill text-xs sm:text-sm text-white placeholder-txt-muted focus:border-accent focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-xs font-semibold text-txt-secondary">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-txt-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 pl-11 pr-11 rounded-full glass-pill text-xs sm:text-sm text-white placeholder-txt-muted focus:border-accent focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-txt-muted hover:text-white p-1 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none text-txt-secondary">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#FF7A1A] cursor-pointer"
                />
                <span className="font-medium">Remember me</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  alert('Password reset link has been dispatched to your registered email.')
                }
                className="text-accent-amber hover:text-white font-semibold transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full btn-flame btn-shimmer text-xs sm:text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>{mode === 'login' ? 'Signing in…' : 'Creating account…'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts Collapsible */}
          {!isProduction && (
            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowDemoChips(!showDemoChips)}
                className="inline-flex items-center gap-1 text-xs text-txt-secondary hover:text-white font-medium transition-colors"
              >
                <span>Try a demo account</span>
                {showDemoChips ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showDemoChips && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('admin')}
                    className="p-2.5 rounded-2xl pill-opt text-left"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <ShieldCheck className="w-3.5 h-3.5 text-accent-amber" />
                      <span>Admin</span>
                    </div>
                    <div className="text-[10px] text-txt-muted mt-0.5 truncate">
                      admin@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('outlet')}
                    className="p-2.5 rounded-2xl pill-opt text-left"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <Store className="w-3.5 h-3.5 text-accent-amber" />
                      <span>Outlet</span>
                    </div>
                    <div className="text-[10px] text-txt-muted mt-0.5 truncate">
                      outlet@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('customer')}
                    className="p-2.5 rounded-2xl pill-opt text-left"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <UserCheck className="w-3.5 h-3.5 text-accent-amber" />
                      <span>Customer</span>
                    </div>
                    <div className="text-[10px] text-txt-muted mt-0.5 truncate">
                      customer@dreambubbles.com
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Back to menu link */}
      <div className="mt-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-txt-secondary hover:text-white transition-colors py-1.5 px-4 rounded-full glass-pill"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-accent-amber" />
          <span>Back to menu</span>
        </Link>
      </div>
    </div>
  );
}
