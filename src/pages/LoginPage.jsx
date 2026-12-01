import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Store,
  Flame,
  Drumstick,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, register, isAuthenticated, user, loading } = useAuth();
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
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isWiggling, setIsWiggling] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [showDemoChips, setShowDemoChips] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [sparks, setSparks] = useState([]);

  const sparkIdRef = useRef(0);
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

  const spawnSpark = useCallback(() => {
    const id = ++sparkIdRef.current;
    const size = 2 + Math.random() * 4;
    const left = 10 + Math.random() * 80;
    const colors = ['#FFB800', '#FF7A00', '#FF4500', '#FFE066'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const dx = (Math.random() - 0.5) * 140;
    const dy = -(180 + Math.random() * 300);
    const duration = 1.8 + Math.random() * 2;

    setSparks((prev) => [...prev.slice(-18), { id, size, left, color, dx, dy, duration }]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== id));
    }, duration * 1000);
  }, []);

  useEffect(() => {
    const interval = setInterval(spawnSpark, 360);
    return () => clearInterval(interval);
  }, [spawnSpark]);

  const trackTextInput = (val) => {
    if (isPasswordFocused && !showPassword) return;
    const progress = Math.min(val.length / 28, 1);
    const offsetX = (progress - 0.5) * 8;
    setPupilOffset({ x: offsetX, y: 2.5 });
  };

  const resetPupils = () => setPupilOffset({ x: 0, y: 0 });

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 380);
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

  const mascotStateClass = isPasswordFocused
    ? showPassword
      ? 'mascot-peeking'
      : 'mascot-hiding'
    : '';

  const steamWaves = [
    { left: '6%', duration: '7s', delay: '0s', width: '100px' },
    { left: '22%', duration: '9s', delay: '1.5s', width: '130px' },
    { left: '42%', duration: '8s', delay: '0.8s', width: '110px' },
    { left: '64%', duration: '10s', delay: '2.2s', width: '140px' },
    { left: '84%', duration: '7.5s', delay: '1.1s', width: '95px' },
  ];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-[#FFB800] selection:text-[#1A0B06]"
      style={{
        background: 'radial-gradient(circle at 50% 10%, #4A1508 0%, #240903 55%, #120401 100%)',
      }}
    >
      {/* Scoped animations for mascot, steam, sparks & sizzle button */}
      <style>{`
        .font-fredoka { font-family: 'Fredoka', 'Plus Jakarta Sans', sans-serif; }
        .crispy-card {
          background: rgba(42, 18, 10, 0.80);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1.5px solid rgba(255, 184, 0, 0.28);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.78), inset 0 1px 1px rgba(255, 230, 180, 0.15);
        }
        .heat-floor {
          position: fixed;
          bottom: -100px; left: 0; right: 0; height: 280px;
          background: radial-gradient(ellipse at center, rgba(255, 107, 0, 0.35) 0%, rgba(217, 43, 43, 0.15) 45%, transparent 75%);
          pointer-events: none; z-index: 1;
          animation: heatPulse 4s ease-in-out infinite alternate;
        }
        @keyframes heatPulse {
          0% { opacity: 0.7; transform: scaleY(0.95); }
          100% { opacity: 1; transform: scaleY(1.08); }
        }
        .steam-wave {
          position: absolute; bottom: -20px; height: 260px;
          background: linear-gradient(to top, rgba(255, 214, 153, 0.14), rgba(255, 255, 255, 0.02) 70%, transparent);
          border-radius: 50%; filter: blur(18px); pointer-events: none;
          animation: riseSteam linear infinite;
        }
        @keyframes riseSteam {
          0% { transform: translateY(0) scaleX(1) skewX(0deg); opacity: 0; }
          25% { opacity: 0.55; }
          50% { transform: translateY(-35vh) scaleX(1.3) skewX(8deg); }
          75% { opacity: 0.25; }
          100% { transform: translateY(-75vh) scaleX(1.6) skewX(-8deg); opacity: 0; }
        }
        @keyframes sparkRise {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--dx), var(--dy)) scale(0.1); opacity: 0; }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(-6deg); }
          50% { transform: translateY(-18px) rotate(6deg); }
        }
        @keyframes floatMedium {
          0%, 100% { transform: translateY(0px) rotate(8deg); }
          50% { transform: translateY(-14px) rotate(-5deg); }
        }
        @keyframes floatFast {
          0%, 100% { transform: translateY(0px) rotate(-12deg); }
          50% { transform: translateY(-10px) rotate(10deg); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        .animate-float-slow { animation: floatSlow 6s ease-in-out infinite; }
        .animate-float-medium { animation: floatMedium 4.5s ease-in-out infinite; }
        .animate-float-fast { animation: floatFast 3.5s ease-in-out infinite; }
        .animate-wiggle { animation: wiggle 0.35s ease-in-out 2; }
        .mascot-wing-left, .mascot-wing-right {
          transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-origin: center bottom;
        }
        .mascot-hiding .mascot-wing-left { transform: translate(26px, -44px) rotate(32deg); }
        .mascot-hiding .mascot-wing-right { transform: translate(-26px, -44px) rotate(-32deg); }
        .mascot-peeking .mascot-wing-left { transform: translate(26px, -44px) rotate(32deg); }
        .mascot-peeking .mascot-wing-right { transform: translate(-18px, -18px) rotate(-12deg); }
        .mascot-pupil { transition: transform 0.15s ease-out; }
        .crispy-input:focus {
          border-color: #FFB800;
          box-shadow: 0 0 0 4px rgba(255, 184, 0, 0.18);
        }
        .btn-sizzle {
          background: linear-gradient(135deg, #FF7A00 0%, #D92B2B 100%);
          position: relative; overflow: hidden;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .btn-sizzle:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 25px -5px rgba(255, 122, 0, 0.55);
        }
        .btn-sizzle::after {
          content: ''; position: absolute; top: -50%; left: -60%; width: 40%; height: 200%;
          background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.35), transparent);
          transform: rotate(25deg); transition: left 0.65s ease;
        }
        .btn-sizzle:hover::after { left: 130%; }
      `}</style>

      {/* Ambient Heat Floor & Steam */}
      <div className="heat-floor" />
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {steamWaves.map((w, idx) => (
          <div
            key={idx}
            className="steam-wave"
            style={{
              left: w.left,
              width: w.width,
              animationDuration: w.duration,
              animationDelay: w.delay,
            }}
          />
        ))}
      </div>

      {/* Sizzling Sparks */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {sparks.map((s) => (
          <div
            key={s.id}
            className="fixed rounded-full pointer-events-none"
            style={{
              width: `${s.size}px`,
              height: `${s.size}px`,
              left: `${s.left}vw`,
              bottom: '-10px',
              backgroundColor: s.color,
              boxShadow: `0 0 ${s.size * 2}px ${s.color}`,
              '--dx': `${s.dx}px`,
              '--dy': `${s.dy}px`,
              animation: `sparkRise ${s.duration}s ease-out forwards`,
            }}
          />
        ))}
      </div>

      {/* Decorative Floating Crispy Drumsticks & Spice Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Top Left Drumstick */}
        <div className="absolute top-8 left-6 sm:top-14 sm:left-16 opacity-35 sm:opacity-55 animate-float-slow">
          <svg className="w-20 h-20 sm:w-28 sm:h-28 drop-shadow-[0_10px_15px_rgba(255,122,0,0.4)]" viewBox="0 0 120 120" fill="none">
            <path d="M28 92L46 74" stroke="#FFF6E9" strokeWidth="11" strokeLinecap="round" />
            <circle cx="23" cy="90" r="7" fill="#FFF6E9" />
            <circle cx="30" cy="97" r="7" fill="#FFF6E9" />
            <path d="M40 62C46 42 68 22 90 28C106 32 108 54 96 70C84 86 62 90 46 80C38 75 37 69 40 62Z" fill="url(#drumGrad1)" />
            <circle cx="72" cy="42" r="5" fill="#FF9E00" opacity="0.7" />
            <circle cx="86" cy="54" r="6" fill="#B84A00" opacity="0.5" />
            <circle cx="64" cy="64" r="4" fill="#FFD166" opacity="0.6" />
            <defs>
              <linearGradient id="drumGrad1" x1="40" y1="25" x2="100" y2="85" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFB800" />
                <stop offset="0.55" stopColor="#E86A00" />
                <stop offset="1" stopColor="#9E2A00" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Bottom Right Drumstick */}
        <div className="absolute bottom-10 right-6 sm:bottom-16 sm:right-20 opacity-35 sm:opacity-55 animate-float-medium">
          <svg className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[0_10px_15px_rgba(217,43,43,0.45)]" viewBox="0 0 120 120" fill="none">
            <path d="M92 28L74 46" stroke="#FFF6E9" strokeWidth="11" strokeLinecap="round" />
            <circle cx="97" cy="30" r="7" fill="#FFF6E9" />
            <circle cx="90" cy="23" r="7" fill="#FFF6E9" />
            <path d="M80 58C74 78 52 98 30 92C14 88 12 66 24 50C36 34 58 30 74 40C82 45 83 51 80 58Z" fill="url(#drumGrad2)" />
            <circle cx="48" cy="74" r="5" fill="#FFD166" opacity="0.6" />
            <circle cx="35" cy="60" r="6" fill="#9E2A00" opacity="0.5" />
            <defs>
              <linearGradient id="drumGrad2" x1="80" y1="95" x2="20" y2="35" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF9E00" />
                <stop offset="0.5" stopColor="#D94E00" />
                <stop offset="1" stopColor="#8A1C00" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Top Right Chili */}
        <div className="hidden md:block absolute top-24 right-28 opacity-40 animate-float-fast">
          <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none">
            <path d="M16 46C22 48 38 44 46 28C50 20 48 12 44 10C41 14 38 22 30 30C22 38 14 41 12 43C11 44 13 45 16 46Z" fill="#D92B2B" />
            <path d="M44 10C46 6 50 5 53 6" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {/* Bottom Left Spice Flake */}
        <div className="hidden md:block absolute bottom-28 left-24 opacity-40 animate-float-slow">
          <svg className="w-20 h-20" viewBox="0 0 80 80" fill="none">
            <path d="M22 50C25 32 45 20 58 28C66 34 62 50 48 56C34 62 20 58 22 50Z" fill="#FF7A00" />
            <circle cx="38" cy="40" r="3" fill="#FFF6E9" opacity="0.8" />
            <circle cx="48" cy="36" r="2.5" fill="#FFF6E9" opacity="0.8" />
          </svg>
        </div>
      </div>

      {/* Main Login Container */}
      <main className="w-full max-w-md z-10 relative pt-10 sm:pt-12">
        {/* Interactive Chef Rooster Mascot perched on top of Card */}
        <div
          onClick={() => {
            setIsWiggling(true);
            for (let i = 0; i < 6; i++) spawnSpark();
            setTimeout(() => setIsWiggling(false), 750);
          }}
          title="Clucky the Head Chef!"
          className={`w-36 h-32 mx-auto -mb-10 relative z-20 select-none transition-transform duration-300 hover:scale-105 cursor-pointer ${mascotStateClass} ${
            isWiggling ? 'animate-wiggle' : ''
          }`}
        >
          <svg viewBox="0 0 180 150" className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.6)] overflow-visible">
            {/* Comb */}
            <path d="M74 32C70 18 82 12 88 22C92 10 106 12 104 24C112 18 120 26 112 36Z" fill="#E62E2E" />
            {/* Chef Hat */}
            <path d="M66 38C56 34 56 18 68 16C72 6 94 4 102 14C114 12 122 24 114 36L110 46H70L66 38Z" fill="#FFFFFF" />
            <rect x="69" y="41" width="42" height="7" rx="3" fill="#FFB800" />
            {/* Rooster Head & Body */}
            <path d="M52 96C52 62 68 46 90 46C112 46 128 62 128 96C128 124 112 136 90 136C68 136 52 124 52 96Z" fill="#FFF6E9" />
            {/* Cheek Blushes */}
            <ellipse cx="66" cy="88" rx="8" ry="5" fill="#FF9E7D" opacity="0.65" />
            <ellipse cx="114" cy="88" rx="8" ry="5" fill="#FF9E7D" opacity="0.65" />

            {/* Eyes */}
            <g>
              <circle cx="74" cy="74" r="11" fill="#FFFFFF" stroke="#2A120A" strokeWidth="2.5" />
              <circle cx="106" cy="74" r="11" fill="#FFFFFF" stroke="#2A120A" strokeWidth="2.5" />
              <g
                className="mascot-pupil"
                style={{ transform: `translate(${pupilOffset.x}px, ${pupilOffset.y}px)` }}
              >
                <circle cx="74" cy="74" r="5.5" fill="#1A0B06" />
                <circle cx="76" cy="72" r="2" fill="#FFFFFF" />
              </g>
              <g
                className="mascot-pupil"
                style={{ transform: `translate(${pupilOffset.x}px, ${pupilOffset.y}px)` }}
              >
                <circle cx="106" cy="74" r="5.5" fill="#1A0B06" />
                <circle cx="108" cy="72" r="2" fill="#FFFFFF" />
              </g>
            </g>

            {/* Wattle */}
            <path d="M84 96C84 108 96 108 96 96Z" fill="#D92B2B" />
            {/* Beak */}
            <path d="M80 85C80 81 100 81 100 85L90 98L80 85Z" fill="#FFB800" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M82 87H98" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />

            {/* Left Wing */}
            <g className="mascot-wing-left">
              <path d="M54 94C36 96 32 118 48 124C58 128 64 114 60 100Z" fill="#FFE4B5" stroke="#E8C382" strokeWidth="2" />
            </g>
            {/* Right Wing */}
            <g className="mascot-wing-right">
              <path d="M126 94C144 96 148 118 132 124C122 128 116 114 120 100Z" fill="#FFE4B5" stroke="#E8C382" strokeWidth="2" />
            </g>
          </svg>
        </div>

        {/* Main Glass Card */}
        <div
          className={`crispy-card rounded-3xl p-6 sm:p-9 pt-12 sm:pt-14 relative overflow-hidden shadow-[0_0_30px_rgba(255,122,0,0.3)] ${
            isShaking ? 'animate-wiggle' : ''
          }`}
        >
          {/* Top Golden Highlight Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#D92B2B] via-[#FFB800] to-[#FF7A00]" />

          {/* Brand Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] text-xs font-semibold tracking-wider uppercase mb-2">
              <Flame className="w-3.5 h-3.5 text-[#FF7A00] animate-pulse" />
              <span>Hot &amp; Fresh Rewards</span>
            </div>
            <h1 className="font-fredoka text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Dream <span className="text-[#FFB800]">Bubbles</span>
            </h1>
            <p className="text-amber-100/75 text-sm mt-1">
              {mode === 'login'
                ? 'Sign in to unlock crispy perks & order direct!'
                : 'Join Dream Bubbles for faster orders & crispy perks!'}
            </p>
          </div>

          {/* Sliding Tab Toggle (Sign In / Register) */}
          <div className="relative grid grid-cols-2 bg-[#1A0B06]/85 p-1.5 rounded-2xl border border-amber-500/20 mb-5">
            <div
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] bg-gradient-to-r from-[#FF7A00] to-[#D92B2B] rounded-xl shadow-md transition-transform duration-300"
              style={{ transform: mode === 'register' ? 'translateX(100%)' : 'translateX(0%)' }}
            />
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`relative z-10 py-2 text-sm font-bold transition-colors ${
                mode === 'login' ? 'text-white' : 'text-amber-200/70 hover:text-white'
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
              className={`relative z-10 py-2 text-sm font-bold transition-colors ${
                mode === 'register' ? 'text-white' : 'text-amber-200/70 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {/* Inline Error Alert */}
          {errorMsg && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name (Register Only) */}
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="register-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-amber-200/90 ml-1"
                >
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-amber-400/80 pointer-events-none">
                    <Drumstick className="w-4 h-4" />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      trackTextInput(e.target.value);
                    }}
                    onFocus={(e) => trackTextInput(e.target.value)}
                    onBlur={resetPupils}
                    placeholder="e.g. Priya Sharma"
                    className="crispy-input w-full pl-10 pr-4 py-3 bg-[#1A0B06]/75 border border-amber-500/25 rounded-xl text-white placeholder-amber-200/35 text-sm focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold uppercase tracking-wider text-amber-200/90 mb-1.5 ml-1"
              >
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-amber-400/80 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    trackTextInput(e.target.value);
                  }}
                  onFocus={(e) => trackTextInput(e.target.value)}
                  onBlur={resetPupils}
                  placeholder="name@dreambubbles.com"
                  className="crispy-input w-full pl-10 pr-4 py-3 bg-[#1A0B06]/75 border border-amber-500/25 rounded-xl text-white placeholder-amber-200/35 text-sm focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Phone (Register Only) */}
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="register-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-amber-200/90 mb-1.5 ml-1"
                >
                  Phone Number (WhatsApp)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-amber-400/80 pointer-events-none">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    id="register-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      trackTextInput(e.target.value);
                    }}
                    onFocus={(e) => trackTextInput(e.target.value)}
                    onBlur={resetPupils}
                    placeholder="+91 98765 43210"
                    className="crispy-input w-full pl-10 pr-4 py-3 bg-[#1A0B06]/75 border border-amber-500/25 rounded-xl text-white placeholder-amber-200/35 text-sm focus:outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5 ml-1 mr-1">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-amber-200/90"
                >
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(true)}
                    className="text-xs text-[#FFB800] hover:text-amber-300 font-medium transition-colors"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-amber-400/80 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => {
                    setIsPasswordFocused(false);
                    resetPupils();
                  }}
                  placeholder="••••••••"
                  className="crispy-input w-full pl-10 pr-11 py-3 bg-[#1A0B06]/75 border border-amber-500/25 rounded-xl text-white placeholder-amber-200/35 text-sm focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-amber-200/60 hover:text-[#FFB800] transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4 text-[#FFB800]" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Keep me logged in */}
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-5 h-5 rounded-md bg-[#1A0B06] border border-amber-500/40 peer-checked:bg-[#FFB800] peer-checked:border-[#FFB800] flex items-center justify-center transition-all">
                  <Check className="w-3 h-3 text-[#1A0B06] opacity-0 peer-checked:opacity-100 stroke-[3]" />
                </div>
                <span className="ml-2 text-xs text-amber-100/80 group-hover:text-white transition-colors">
                  Keep me logged in
                </span>
              </label>

              <span className="text-xs text-amber-300/80 font-medium flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#D92B2B]" />
                <span>Extra Crispy Mode</span>
              </span>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={loading}
              className="btn-sizzle w-full py-3.5 px-6 rounded-xl font-fredoka font-bold text-lg text-white tracking-wide shadow-lg flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{mode === 'login' ? 'Firing up...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Start Feasting' : 'Join Dream Bubbles'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo Credentials (Hidden in Production) */}
          {!isProduction && (
            <div className="mt-6 pt-4 border-t border-amber-500/20">
              <button
                type="button"
                onClick={() => setShowDemoChips((v) => !v)}
                className="inline-flex items-center gap-1 text-xs text-amber-200/75 hover:text-[#FFB800] font-medium transition-colors"
              >
                <span>Try a demo account</span>
                {showDemoChips ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showDemoChips && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => handleQuickFill('admin')}
                    className="p-2.5 rounded-xl bg-[#1A0B06]/75 border border-amber-500/25 hover:border-[#FFB800]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#FFB800]" />
                      <span>Admin</span>
                    </div>
                    <div className="text-[10px] text-amber-200/60 mt-0.5 truncate">
                      admin@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('outlet')}
                    className="p-2.5 rounded-xl bg-[#1A0B06]/75 border border-amber-500/25 hover:border-[#FFB800]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <Store className="w-3.5 h-3.5 text-[#FFB800]" />
                      <span>Outlet</span>
                    </div>
                    <div className="text-[10px] text-amber-200/60 mt-0.5 truncate">
                      outlet@dreambubbles.com
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickFill('customer')}
                    className="p-2.5 rounded-xl bg-[#1A0B06]/75 border border-amber-500/25 hover:border-[#FFB800]/60 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1 font-bold text-xs text-white">
                      <UserCheck className="w-3.5 h-3.5 text-[#FFB800]" />
                      <span>Customer</span>
                    </div>
                    <div className="text-[10px] text-amber-200/60 mt-0.5 truncate">
                      customer@dreambubbles.com
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Back to Menu Link */}
        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200/70 hover:text-[#FFB800] transition-colors py-1.5 px-4 rounded-full bg-[#1A0B06]/60 border border-amber-500/20"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to menu</span>
          </Link>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div
          onClick={() => setForgotModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="crispy-card max-w-sm w-full rounded-3xl p-7 text-center border-2 border-[#FFB800] relative animate-scale-in"
          >
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-amber-200/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#FFB800] to-[#FF7A00] flex items-center justify-center shadow-[0_0_25px_rgba(255,184,0,0.5)]">
              <Flame className="w-8 h-8 text-[#1A0B06]" />
            </div>
            <h2 className="font-fredoka text-2xl font-bold text-white mb-2">
              Secret Sauce Reset!
            </h2>
            <p className="text-amber-100/80 text-xs sm:text-sm mb-5 leading-relaxed">
              We&apos;ve sent a password reset link to{' '}
              <span className="text-[#FFB800] font-semibold">
                {email.trim() || 'your registered email'}
              </span>
              . Check your inbox!
            </p>
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              className="btn-sizzle w-full py-3 rounded-xl font-fredoka font-bold text-white tracking-wide"
            >
              Got It!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
