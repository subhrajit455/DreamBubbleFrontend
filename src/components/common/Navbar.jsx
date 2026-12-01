import React, { useState } from 'react';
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
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOutlet } from '../../context/OutletContext';
import { useAuth } from '../../context/AuthContext';
import { getGoogleMapsSearchUrl } from '../../utils/outletLinks';

export default function Navbar() {
  const { cartCount, setIsCartOpen, favorites } = useCart();
  const { selectedOutlet, outlets, changeSelectedOutlet, detectLocation, isLocating } = useOutlet();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith('/admin');

  const [showMobileOutletModal, setShowMobileOutletModal] = useState(false);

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

              {/* Circular Profile Avatar Button with Coral Notification Dot (Reference Top-Right) */}
              {isAuthenticated ? (
                <div className="flex items-center gap-1.5">
                  <div
                    className="relative w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center text-xs font-extrabold text-white border border-white/20 bg-gradient-to-br from-[#3D322B] to-[#211B17]"
                    title={user.name}
                  >
                    <span>{userInitials}</span>
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#FF4D3D] ring-2 ring-[#151210]" />
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="hidden sm:flex w-9 h-9 rounded-full glass-icon-btn items-center justify-center text-txt-secondary hover:text-white"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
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
