import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  MapPin,
  Phone,
  ChevronDown,
  X,
  Navigation,
  Check,
  User,
  LogOut,
  ShieldCheck,
  Store,
  Home,
  Tag,
  Heart,
  Menu,
  Sparkles,
  ChevronRight,
  Camera,
  Trash2,
  Loader2,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOutlet } from '../../context/OutletContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/apiClient';
import { getGoogleMapsSearchUrl } from '../../utils/outletLinks';

export default function Navbar() {
  const { cartCount, setIsCartOpen, favorites } = useCart();
  const { selectedOutlet, outlets, changeSelectedOutlet, detectLocation, isLocating } = useOutlet();
  const { user, isAuthenticated, logout, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith('/admin');

  const [showMobileOutletModal, setShowMobileOutletModal] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const profileRef = useRef(null);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [user?.avatarUrl]);

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Only JPEG, PNG, or WebP images are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile picture must be 5 MB or smaller.');
      return;
    }

    try {
      setUploadingAvatar(true);
      const res = await api.uploadProfileAvatar(file);
      if (res.success && res.user) {
        updateUserProfile(res.user);
        setAvatarLoadError(false);
        toast.success('Profile picture updated!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setUploadingAvatar(true);
      const res = await api.deleteProfileAvatar();
      if (res.success && res.user) {
        updateUserProfile(res.user);
        toast.info('Profile picture removed.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to remove profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  useEffect(() => {
    setShowProfilePopover(false);
  }, [location.pathname, isAuthenticated]);

  useEffect(() => {
    if (!showProfilePopover) return;
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfilePopover(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowProfilePopover(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showProfilePopover]);

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : null;

  const handleJumpToSection = (hash) => {
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
    } else {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      {/* Top Frosted Glass Header */}
      <header className="sticky top-0 z-40 bg-[#151210]/78 backdrop-blur-2xl border-b border-white/[0.08] transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[70px] gap-3">

            {/* Left: Circular Frosted Menu/Outlet Button + Brand */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setShowMobileOutletModal(true)}
                className="w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center text-txt-primary shrink-0"
                aria-label="Choose kitchen outlet"
                title="Switch Kitchen Outlet"
              >
                <Menu className="w-4 h-4 text-white/90" />
              </button>

              <Link to="/" className="flex items-center gap-2.5 group min-w-0">
                <div className="min-w-0">
                  <span className="text-base sm:text-lg font-extrabold tracking-tight text-white font-heading block leading-tight truncate">
                    Dream <span className="text-accent-amber">Bubbles</span>
                  </span>
                  <span className="text-[10px] text-txt-muted font-medium flex items-center gap-1 truncate">
                    <MapPin className="w-2.5 h-2.5 text-accent shrink-0" />
                    <span className="truncate">
                      {selectedOutlet ? selectedOutlet.name : 'Select Kolkata Kitchen'}
                    </span>
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Center: Frosted Glass Outlet Selector Pill */}
            {!isAdmin && (
              <div className="hidden lg:flex items-center gap-2">
                <div className="relative group">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3.5 py-2 rounded-full glass-pill hover:border-white/20 text-xs font-semibold text-txt-primary transition-all"
                  >
                    <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_#FF7A1A] shrink-0" />
                    <span className="max-w-[180px] truncate">
                      {selectedOutlet ? selectedOutlet.name : 'Choose Outlet'}
                    </span>
                    {selectedOutlet?.distanceKm !== undefined && (
                      <span className="bg-accent/20 text-accent-amber text-[10px] px-2 py-0.5 rounded-full font-bold border border-accent/30">
                        {selectedOutlet.distanceKm} km
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 text-txt-muted" />
                  </button>

                  {/* Desktop Frosted Dropdown */}
                  <div className="absolute left-0 pt-2 w-80 hidden group-hover:block z-50">
                    <div className="glass-card rounded-[22px] p-2.5 text-txt-primary">
                      <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                          Select Kitchen
                        </span>
                        <button
                          onClick={detectLocation}
                          disabled={isLocating}
                          className="text-xs text-accent-amber hover:text-accent flex items-center gap-1 font-semibold"
                        >
                          <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                          <span>{isLocating ? 'Locating...' : 'Locate Me'}</span>
                        </button>
                      </div>
                      <div className="max-h-64 overflow-y-auto py-1.5 space-y-1 no-scrollbar">
                        {outlets.map((outlet) => {
                          const mapsUrl = getGoogleMapsSearchUrl(outlet);
                          const active = selectedOutlet?._id === outlet._id;
                          return (
                            <div
                              key={outlet._id}
                              className={`rounded-2xl px-3 py-2.5 text-xs flex items-start justify-between gap-2 transition-all ${
                                active
                                  ? 'tile-cat-active text-white'
                                  : 'hover:bg-white/[0.06] text-txt-primary'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => changeSelectedOutlet(outlet)}
                                className="flex-1 text-left min-w-0"
                              >
                                <div className="font-bold truncate">{outlet.name}</div>
                                <div className={`text-[11px] line-clamp-1 ${active ? 'text-white/80' : 'text-txt-muted'}`}>
                                  {outlet.address}
                                </div>
                              </button>

                              <div className="flex flex-col items-end gap-1 shrink-0">
                                {outlet.distanceKm !== undefined && (
                                  <span className="text-[11px] font-bold text-accent-amber whitespace-nowrap">
                                    {outlet.distanceKm} km
                                  </span>
                                )}
                                {mapsUrl && (
                                  <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-txt-secondary hover:text-white transition-colors whitespace-nowrap"
                                  >
                                    <MapPin className="w-3 h-3" />
                                    <span>Map</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedOutlet?.phone && (
                  <a
                    href={`tel:${selectedOutlet.phone}`}
                    className="flex items-center gap-1.5 text-xs text-txt-secondary hover:text-white font-semibold px-3 py-2 rounded-full glass-pill transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-accent-amber" />
                    <span>{selectedOutlet.phone}</span>
                  </a>
                )}
              </div>
            )}

            {/* Right Navigation & Avatar Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div className="hidden md:flex items-center gap-1 glass-pill rounded-full p-1">
                <Link
                  to="/"
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                    location.pathname === '/'
                      ? 'btn-flame text-white'
                      : 'text-txt-secondary hover:text-white'
                  }`}
                >
                  Home
                </Link>

                <button
                  type="button"
                  onClick={() => handleJumpToSection('#offers')}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full text-txt-secondary hover:text-white transition-colors"
                >
                  Offers
                </button>

                <Link
                  to="/outlets"
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                    location.pathname === '/outlets'
                      ? 'btn-flame text-white'
                      : 'text-txt-secondary hover:text-white'
                  }`}
                >
                  Outlets
                </Link>

                <button
                  type="button"
                  onClick={() => handleJumpToSection('#contact')}
                  className="hidden xl:inline-flex text-xs font-semibold px-3 py-1.5 rounded-full text-txt-secondary hover:text-white transition-colors"
                >
                  Contact
                </button>
              </div>

              {/* Cart Pill Button - Glowing Flame Orange */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative px-3.5 py-2 rounded-full btn-flame text-xs sm:text-sm flex items-center gap-2"
                aria-label="View Cart"
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span className="hidden sm:inline font-bold">Cart</span>
                {cartCount > 0 && (
                  <span className="bg-black/35 text-white text-[11px] font-extrabold px-1.5 py-0.2 rounded-full border border-white/20">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Quick Portal Badges for Admin / Outlet Managers */}
              {isAuthenticated && user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold glass-pill text-accent-amber border-accent/40 hover:bg-accent/15 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              {isAuthenticated && user?.role === 'outlet' && (
                <Link
                  to="/outlet"
                  className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold glass-pill text-success border-success/40 hover:bg-success/15 transition-colors"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Portal</span>
                </Link>
              )}

              {/* Circular Profile Avatar Button with Decorated Popover */}
              {isAuthenticated ? (
                <div ref={profileRef} className="relative">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                  <button
                    type="button"
                    onClick={() => setShowProfilePopover((prev) => !prev)}
                    aria-expanded={showProfilePopover}
                    aria-haspopup="menu"
                    aria-label="Open profile menu"
                    className={`relative w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center text-xs font-extrabold text-white border transition-all bg-gradient-to-br from-[#3D322B] to-[#211B17] ${
                      showProfilePopover
                        ? 'border-accent ring-2 ring-accent/35 scale-105'
                        : 'border-white/20 hover:border-accent/60'
                    }`}
                  >
                    {user?.avatarUrl && !avatarLoadError ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        onError={() => setAvatarLoadError(true)}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span>{userInitials}</span>
                    )}
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#FF4D3D] ring-2 ring-[#151210]" />
                  </button>

                  {showProfilePopover && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-3 w-72 sm:w-80 glass-card rounded-[24px] p-4 border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.75)] z-50 overflow-hidden animate-scale-in origin-top-right"
                    >
                      {/* Warm ambient glow */}
                      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-accent/25 blur-2xl pointer-events-none" />
                      <div className="absolute -bottom-10 -left-10 w-24 h-24 rounded-full bg-accent-amber/10 blur-2xl pointer-events-none" />

                      {/* Decorated User Header with VaisBucket Avatar Upload */}
                      <div className="relative flex items-center gap-3 pb-3.5 border-b border-white/10">
                        <div className="relative shrink-0 group">
                          <button
                            type="button"
                            onClick={() => !uploadingAvatar && avatarInputRef.current?.click()}
                            disabled={uploadingAvatar}
                            title="Upload profile picture"
                            aria-label="Upload profile picture"
                            className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#FF9033] to-[#C2440C] p-[2px] shadow-glow-orange block focus:outline-none"
                          >
                            <div className="w-full h-full rounded-full bg-[#211B17] overflow-hidden flex items-center justify-center text-sm font-extrabold text-white relative">
                              {user?.avatarUrl && !avatarLoadError ? (
                                <img
                                  src={user.avatarUrl}
                                  alt={user.name}
                                  onError={() => setAvatarLoadError(true)}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{userInitials}</span>
                              )}
                              {uploadingAvatar ? (
                                <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                                  <Loader2 className="w-4 h-4 text-accent-amber animate-spin" />
                                </div>
                              ) : (
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Camera className="w-4 h-4 text-white" />
                                </div>
                              )}
                            </div>
                          </button>

                          {/* Mini Camera Badge */}
                          <button
                            type="button"
                            onClick={() => !uploadingAvatar && avatarInputRef.current?.click()}
                            disabled={uploadingAvatar}
                            aria-label="Change profile photo"
                            className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#251E19] border border-accent/60 text-accent-amber hover:bg-accent hover:text-white flex items-center justify-center shadow-md transition-colors"
                          >
                            <Camera className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-extrabold text-white font-heading truncate">
                              {user.name}
                            </p>
                            <Sparkles className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                          </div>
                          <p className="text-[11px] text-txt-muted truncate">{user.email}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent/15 text-accent-amber border border-accent/30">
                              {user.role === 'admin'
                                ? 'Operations Admin'
                                : user.role === 'outlet'
                                ? 'Outlet Manager'
                                : 'Dream Member'}
                            </span>
                            {user?.avatarUrl && !avatarLoadError && (
                              <button
                                type="button"
                                onClick={handleRemoveAvatar}
                                disabled={uploadingAvatar}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-txt-muted hover:text-danger bg-white/[0.04] hover:bg-danger/10 border border-white/10 transition-colors"
                                title="Remove photo"
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quick Stats Strip */}
                      <div className="relative grid grid-cols-2 gap-2 py-3 border-b border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfilePopover(false);
                            setIsCartOpen(true);
                          }}
                          className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-left transition-colors"
                        >
                          <div className="flex items-center justify-between text-[10px] text-txt-muted font-semibold uppercase tracking-wider">
                            <span>In Cart</span>
                            <ShoppingBag className="w-3 h-3 text-accent-amber" />
                          </div>
                          <div className="text-sm font-extrabold text-white mt-0.5">
                            {cartCount} {cartCount === 1 ? 'item' : 'items'}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowProfilePopover(false);
                            handleJumpToSection('#menu');
                          }}
                          className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-left transition-colors"
                        >
                          <div className="flex items-center justify-between text-[10px] text-txt-muted font-semibold uppercase tracking-wider">
                            <span>Favorites</span>
                            <Heart className="w-3 h-3 text-[#FF5545] fill-[#FF5545]" />
                          </div>
                          <div className="text-sm font-extrabold text-white mt-0.5">
                            {favorites.length} saved
                          </div>
                        </button>
                      </div>

                      {/* Quick Info & Links */}
                      <div className="relative py-2.5 space-y-1">
                        {selectedOutlet && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowProfilePopover(false);
                              setShowMobileOutletModal(true);
                            }}
                            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-white/[0.06] text-xs transition-colors text-left"
                          >
                            <span className="flex items-center gap-2 min-w-0 text-txt-secondary">
                              <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                              <span className="truncate">{selectedOutlet.name}</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-txt-muted shrink-0" />
                          </button>
                        )}

                        {user?.phone && (
                          <div className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-txt-muted">
                            <Phone className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                            <span>{user.phone}</span>
                          </div>
                        )}

                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setShowProfilePopover(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/25 text-xs font-bold text-accent-amber transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Admin Portal</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        {user?.role === 'outlet' && (
                          <Link
                            to="/outlet"
                            onClick={() => setShowProfilePopover(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-success/10 hover:bg-success/20 border border-success/25 text-xs font-bold text-success transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <Store className="w-3.5 h-3.5" />
                              <span>Outlet Portal</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>

                      {/* Sign Out Action */}
                      <div className="relative pt-2.5 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfilePopover(false);
                            logout();
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-danger/10 hover:bg-danger/20 border border-danger/25 text-danger text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="relative w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center text-white hover:border-accent/50"
                  title="Sign In"
                  aria-label="Sign In"
                >
                  <User className="w-4 h-4 text-white/90" />
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF4D3D] ring-2 ring-[#151210]" />
                </Link>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Frosted-Glass Pill Bottom Navigation Dock (Reference Left Screen) */}
      {!isAdmin && (
        <nav
          aria-label="Mobile navigation"
          className="sm:hidden fixed bottom-3 left-3 right-3 z-40 glass-dock rounded-[28px] px-2 py-2 safe-area-pb"
        >
          <div className="grid grid-cols-4 items-center">
            {/* 1. Home */}
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-all ${
                location.pathname === '/'
                  ? 'text-accent font-bold'
                  : 'text-txt-muted hover:text-white'
              }`}
            >
              <Home
                className={`w-5 h-5 ${
                  location.pathname === '/'
                    ? 'text-accent fill-accent drop-shadow-[0_0_8px_rgba(255,122,26,0.6)]'
                    : ''
                }`}
              />
              <span>Home</span>
            </Link>

            {/* 2. Offers / Outlets */}
            <Link
              to="/outlets"
              className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-all ${
                location.pathname === '/outlets'
                  ? 'text-accent font-bold'
                  : 'text-txt-muted hover:text-white'
              }`}
            >
              <Tag
                className={`w-5 h-5 ${
                  location.pathname === '/outlets'
                    ? 'text-accent fill-accent/20 drop-shadow-[0_0_8px_rgba(255,122,26,0.6)]'
                    : ''
                }`}
              />
              <span>Outlets</span>
            </Link>

            {/* 3. Orders / Cart */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-txt-muted hover:text-white transition-all"
            >
              <div className="relative">
                <ShoppingBag className={`w-5 h-5 ${cartCount > 0 ? 'text-accent-amber' : ''}`} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full btn-flame text-[9px] font-extrabold text-white flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className={cartCount > 0 ? 'text-white font-bold' : ''}>Orders</span>
            </button>

            {/* 4. Favorite */}
            <button
              type="button"
              onClick={() => handleJumpToSection('#menu')}
              className="relative flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-txt-muted hover:text-white transition-all"
            >
              <div className="relative">
                <Heart
                  className={`w-5 h-5 ${
                    favorites.length > 0 ? 'text-[#FF5545] fill-[#FF5545]' : ''
                  }`}
                />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[15px] h-3.5 px-1 rounded-full bg-[#FF5545] text-[9px] font-bold text-white flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </div>
              <span>Favorite</span>
            </button>
          </div>
        </nav>
      )}

      {/* Outlet Selector Modal Sheet */}
      {showMobileOutletModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4">
          <div className="glass-card text-txt-primary w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-5 max-h-[85vh] flex flex-col animate-scale-in">

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3.5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-accent/15 border border-accent/30 text-accent flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-heading">Select Kitchen Outlet</h3>
                  <p className="text-[11px] text-txt-muted">Pick nearest branch for takeaway or dine-in</p>
                </div>
              </div>
              <button
                onClick={() => setShowMobileOutletModal(false)}
                className="w-8 h-8 rounded-full glass-icon-btn flex items-center justify-center text-txt-secondary hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* GPS Button */}
            <div className="py-3.5">
              <button
                onClick={() => {
                  detectLocation();
                  setShowMobileOutletModal(false);
                }}
                disabled={isLocating}
                className="w-full py-2.5 px-4 rounded-full btn-flame text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Detecting coordinates...' : 'Auto-Detect Closest Outlet (GPS)'}</span>
              </button>
            </div>

            {/* Outlets List */}
            <div className="space-y-2 overflow-y-auto max-h-72 pr-0.5 no-scrollbar">
              {outlets.map((outlet) => {
                const isSelected = selectedOutlet?._id === outlet._id;
                const mapsUrl = getGoogleMapsSearchUrl(outlet);
                return (
                  <div
                    key={outlet._id}
                    className={`w-full p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 transition-all ${
                      isSelected
                        ? 'tile-cat-active text-white'
                        : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] text-txt-primary'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        changeSelectedOutlet(outlet);
                        setShowMobileOutletModal(false);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="font-bold truncate text-white">{outlet.name}</div>
                      <div className={`text-[11px] line-clamp-1 ${isSelected ? 'text-white/80' : 'text-txt-muted'}`}>
                        {outlet.address}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-amber hover:text-white whitespace-nowrap"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Directions</span>
                        </a>
                      )}
                      {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}
    </>
  );
}
