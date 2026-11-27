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

  // Read optional redirect query param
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

  // Role-based automatic redirect if already authenticated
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
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-8 sm:py-12 px-4 sm:px-6 relative z-10">

      {/* Centered Main Card Container: Max Width 960px, Split in Two Halves on Desktop (>=900px) */}
      <div
        className={`w-full max-w-[960px] bg-[#FBF7EF] rounded-2xl border border-[#E2D3B8] shadow-2xl overflow-hidden grid grid-cols-1 min-[900px]:grid-cols-12 animate-scale-in ${isShaking ? 'shake-error' : ''
          }`}
      >

        {/* LEFT HALF: Solid Navy 900 Brand Showcase Panel (Desktop >=900px only) */}
        <div className="hidden min-[900px]:flex min-[900px]:col-span-5 flex-col justify-between p-8 lg:p-10 bg-[#14295A] text-[#FBF7EF] border-r border-[#1F3D7A] relative overflow-hidden">

          {/* Subtle Ambient Decorative Glows */}
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-[#C9A24A]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-[#E8CF8F]/10 blur-3xl pointer-events-none" />

          {/* Top Brand Header */}
          <div className="relative z-10 space-y-2">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-[#1F3D7A] text-[#E8CF8F] flex items-center justify-center shadow-xs border border-[#3A5BA0] group-hover:border-[#C9A24A] transition-colors">
                <CupSoda className="w-5 h-5 text-[#E8CF8F]" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-[#FBF7EF] font-heading leading-tight">
                Dream Bubbles
              </span>
            </Link>
            <p className="text-[#E8CF8F] text-xs font-semibold uppercase tracking-wider pl-0.5">
              Your Chicken Items, your way
            </p>
          </div>

          {/* Center Product Showcase Visual */}
          <div className="relative z-10 my-6">
            {bestsellerLoading ? (
              <div className="h-44 rounded-xl border border-[#3A5BA0]/60 bg-[#1F3D7A]/50 animate-pulse" />
            ) : bestseller ? (
              <div className="relative rounded-xl overflow-hidden border border-[#3A5BA0]/60 shadow-lg bg-[#1F3D7A]/50">
                <SafeImage
                  src={bestseller.imageUrl || bestseller.image}
                  alt={bestseller.name}
                  className="w-full h-44 object-cover"
                  placeholderClassName="w-full h-44 bg-[#1F3D7A]/40 text-[#E8CF8F]/80"
                  iconClassName="w-10 h-10"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14295A]/80 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#FBF7EF] font-bold truncate">{bestseller.name}</span>
                  <span className="text-[#E8CF8F] font-semibold bg-[#14295A]/80 px-2 py-0.5 rounded border border-[#C9A24A]/30 shrink-0">
                    ₹{bestseller.price}
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-44 rounded-xl border border-[#3A5BA0]/60 bg-[#1F3D7A]/40 flex flex-col items-center justify-center gap-2 text-center px-4">
                <CupSoda className="w-10 h-10 text-[#E8CF8F]/80" />
                <span className="text-xs text-[#DCE4F3] font-medium">
                  Freshly brewed across Kolkata kitchens
                </span>
              </div>
            )}
          </div>

          {/* Bottom 3 Perks with Staggered Fade Up */}
          <div className="relative z-10 space-y-3 pt-2 border-t border-[#1F3D7A]">
            <div className="flex items-center gap-2.5 text-xs text-[#DCE4F3] perk-stagger-1">
              <div className="w-7 h-7 rounded-lg bg-[#1F3D7A] flex items-center justify-center shrink-0 border border-[#3A5BA0]/50 text-[#C9A24A]">
                <Clock className="w-3.5 h-3.5 text-[#C9A24A]" />
              </div>
              <span className="font-medium">Track orders in real time</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#DCE4F3] perk-stagger-2">
              <div className="w-7 h-7 rounded-lg bg-[#1F3D7A] flex items-center justify-center shrink-0 border border-[#3A5BA0]/50 text-[#C9A24A]">
                <Heart className="w-3.5 h-3.5 text-[#C9A24A]" />
              </div>
              <span className="font-medium">Save favourite drinks & sugar levels</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#DCE4F3] perk-stagger-3">
              <div className="w-7 h-7 rounded-lg bg-[#1F3D7A] flex items-center justify-center shrink-0 border border-[#3A5BA0]/50 text-[#C9A24A]">
                <Zap className="w-3.5 h-3.5 text-[#C9A24A]" />
              </div>
              <span className="font-medium">Faster checkout to nearest kitchen</span>
            </div>
          </div>

        </div>

        {/* RIGHT HALF: Solid Beige 50 Form Panel */}
        <div className="col-span-1 min-[900px]:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-[#FBF7EF]">

          {/* Mobile-Only Header with Logo & Brand Name */}
          <div className="min-[900px]:hidden flex items-center gap-2.5 mb-5 pb-4 border-b border-[#E2D3B8]">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14295A] text-[#E8CF8F] flex items-center justify-center shadow-xs border border-[#C9A24A]">
                <CupSoda className="w-4 h-4 text-[#E8CF8F]" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-[#14295A] font-heading block leading-tight">
                  Dream Bubbles
                </span>
                <span className="text-[10px] text-[#9C7A2E] font-semibold uppercase tracking-wider">
                  Your Chicken Items, your way
                </span>
              </div>
            </Link>
          </div>

          {/* Heading & Subtext */}
          <div className="space-y-1">
            <h1 className="text-[28px] font-bold text-[#14295A] font-heading leading-tight">
              {mode === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-sm text-[#3A5BA0]">
              {mode === 'login'
                ? 'Sign in to order and track your drinks'
                : 'Join Dream Bubbles for faster orders and perks'}
            </p>
          </div>

          {/* Segmented Control on Beige-100 with Sliding Gold-500 Pill */}
          <div className="relative p-1 bg-[#F3EADB] rounded-xl border border-[#E2D3B8] flex items-center my-6">
            {/* Sliding Pill Indicator */}
            <div
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-[#C9A24A] rounded-lg shadow-xs transition-transform duration-250 ease-out ${mode === 'register' ? 'translate-x-full' : 'translate-x-0'
                }`}
            />
            {/* Sign In Tab Button */}
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`relative z-10 w-1/2 py-2 text-xs sm:text-sm font-bold text-center transition-colors ${mode === 'login' ? 'text-[#14295A]' : 'text-[#14295A]/70 hover:text-[#14295A]'
                }`}
            >
              Sign In
            </button>
            {/* Register Tab Button */}
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`relative z-10 w-1/2 py-2 text-xs sm:text-sm font-bold text-center transition-colors ${mode === 'register' ? 'text-[#14295A]' : 'text-[#14295A]/70 hover:text-[#14295A]'
                }`}
            >
              Register
            </button>
          </div>

          {/* Inline Error Announcement (with aria-live for accessibility) */}
          <div aria-live="polite" className="min-h-[1.5rem] mb-2">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-[10px] bg-[#B5443A]/10 border border-[#B5443A]/30 text-xs text-[#B5443A] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-[#B5443A] shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Authentication Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full Name field (Register only with smooth crossfade) */}
            {mode === 'register' && (
              <div className="space-y-1.5 transition-opacity duration-200">
                <label
                  htmlFor="register-name"
                  className="block text-xs font-semibold text-[#14295A]"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full h-12 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Address field */}
            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#14295A]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-12 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Phone field (Register only with smooth crossfade) */}
            {mode === 'register' && (
              <div className="space-y-1.5 transition-opacity duration-200">
                <label
                  htmlFor="register-phone"
                  className="block text-xs font-semibold text-[#14295A]"
                >
                  Phone number (WhatsApp)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-12 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Password field with show/hide toggle */}
            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#14295A]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 pl-10 pr-11 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A5BA0] hover:text-[#14295A] p-1 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Row below password: Remember me checkbox + Forgot password link */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[#14295A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E2D3B8] text-[#C9A24A] accent-[#C9A24A] focus:ring-1 focus:ring-[#C9A24A] cursor-pointer"
                />
                <span className="font-medium">Remember me</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  alert('Password reset link has been dispatched to your registered email.')
                }
                className="text-[#9C7A2E] hover:underline font-semibold transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button: Full width 48px, Gold-500 with Shimmer */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-[10px] bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs sm:text-sm btn-shimmer transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#14295A]" />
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

          {/* Demo Credentials Collapsible Section (Hidden completely in production) */}
          {!isProduction && (
            <div className="mt-6 pt-4 border-t border-[#E2D3B8]">
              <button
                type="button"
                onClick={() => setShowDemoChips(!showDemoChips)}
                className="inline-flex items-center gap-1 text-xs text-[#3A5BA0] hover:text-[#14295A] font-medium transition-colors"
              >
                <span>Try a demo account</span>
                {showDemoChips ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showDemoChips && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 animate-fadeIn">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('admin')}
                    className="p-2.5 rounded-lg border border-[#E2D3B8] bg-[#F3EADB] hover:bg-[#E2D3B8]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-[#14295A]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#9C7A2E]" />
                      <span>Admin</span>
                    </div>
                    <div className="text-[10px] text-[#3A5BA0] mt-0.5 truncate">
                      admin@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('outlet')}
                    className="p-2.5 rounded-lg border border-[#E2D3B8] bg-[#F3EADB] hover:bg-[#E2D3B8]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-[#14295A]">
                      <Store className="w-3.5 h-3.5 text-[#9C7A2E]" />
                      <span>Outlet</span>
                    </div>
                    <div className="text-[10px] text-[#3A5BA0] mt-0.5 truncate">
                      outlet@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('customer')}
                    className="p-2.5 rounded-lg border border-[#E2D3B8] bg-[#F3EADB] hover:bg-[#E2D3B8]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-[#14295A]">
                      <UserCheck className="w-3.5 h-3.5 text-[#9C7A2E]" />
                      <span>Customer</span>
                    </div>
                    <div className="text-[10px] text-[#3A5BA0] mt-0.5 truncate">
                      customer@dreambubbles.com
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* "← Back to menu" link below the card in beige-100 */}
      <div className="mt-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3EADB] hover:text-white transition-colors py-1 px-3 rounded-lg hover:bg-white/10"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#F3EADB]" />
          <span>← Back to menu</span>
        </Link>
      </div>

    </div>
  );
}
