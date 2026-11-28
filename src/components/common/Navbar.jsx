import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  MapPin,
  Phone,
  ChevronDown,
  UtensilsCrossed,
  X,
  Navigation,
  Check,
  CupSoda,
  User,
  LogOut,
  ShieldCheck,
  Store,
  Sun,
  Moon,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOutlet } from '../../context/OutletContext';
import { useAuth } from '../../context/AuthContext';
import { hasOutletLocation, getGoogleMapsSearchUrl } from '../../utils/outletLinks';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { cartCount, setIsCartOpen } = useCart();
  const { selectedOutlet, outlets, changeSelectedOutlet, detectLocation, isLocating } = useOutlet();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const [showMobileOutletModal, setShowMobileOutletModal] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {/* Top Header - Solid Navy 900 Surface with Cream Text */}
                  <header className="sticky top-0 z-40 bg-glass text-ink border-b border-[#1F3D7A] shadow-md transition-all dark:bg-glass-dark dark:text-ink">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">

            {/* Theme toggle button */}
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="p-2 rounded-full bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#F6F4EE]"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1F3D7A] text-[#F6F4EE] flex items-center justify-center border border-[#3A5BA0] shadow-xs">
                <CupSoda className="w-5 h-5 text-[#F6F4EE]" />
              </div>
              <div>
                <span className="text-lg sm:text-xl font-bold tracking-tight text-[#F6F4EE] font-heading block leading-tight">
                  Dream Bubbles
                </span>
                <p className="text-[11px] text-[#DCE4F3] font-medium">
                  Chicken Items & Indian Bites
                </p>
              </div>
            </Link>

            {/* Desktop Center: Selected Outlet Pill with Hover Dropdown */}
            {!isAdmin && (
              <div className="hidden lg:flex items-center gap-2">
                <div className="relative group">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] border border-[#3A5BA0] text-xs font-semibold text-[#F6F4EE] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#DCE4F3] shrink-0" />
                    <span className="max-w-[180px] truncate">
                      {selectedOutlet ? selectedOutlet.name : 'Choose Outlet'}
                    </span>
                    {selectedOutlet?.distanceKm !== undefined && (
                      <span className="bg-[#14295A] text-[#DCE4F3] text-[10px] px-1.5 py-0.5 rounded font-bold border border-[#3A5BA0]">
                        {selectedOutlet.distanceKm} km
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 text-[#8FA6D1]" />
                  </button>

                  {/* Desktop Dropdown */}
                  <div className="absolute left-0 mt-2 w-80 bg-[#F6F4EE] text-[#0F1E3D] rounded-xl shadow-card border border-[#8FA6D1]/40 p-2 hidden group-hover:block transition-all z-50">
                    <div className="px-3 py-2 border-b border-[#DCE4F3] flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F3D7A]">
                        Select Outlet
                      </span>
                      <button
                        onClick={detectLocation}
                        disabled={isLocating}
                        className="text-xs text-[#1F3D7A] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Navigation className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
                        <span>{isLocating ? 'Locating...' : 'Locate Me'}</span>
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1 space-y-0.5">
                      {outlets.map((outlet) => {
                        const mapsUrl = getGoogleMapsSearchUrl(outlet);
                        return (
                          <div
                            key={outlet._id}
                            className={`rounded-lg px-3 py-2 text-xs sm:text-sm flex items-start justify-between gap-2 transition-colors ${
                              selectedOutlet?._id === outlet._id
                                ? 'bg-[#DCE4F3] text-[#14295A]'
                                : 'hover:bg-white/80 text-[#0F1E3D]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => changeSelectedOutlet(outlet)}
                              className="flex-1 text-left min-w-0"
                            >
                              <div className={selectedOutlet?._id === outlet._id ? 'font-bold' : 'font-semibold'}>
                                {outlet.name}
                              </div>
                              <div className="text-[11px] text-[#3A5BA0] line-clamp-1">
                                {outlet.address}
                              </div>
                            </button>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              {outlet.distanceKm !== undefined && (
                                <span className="text-xs font-bold text-[#1F3D7A] whitespace-nowrap">
                                  {outlet.distanceKm} km
                                </span>
                              )}
                              {mapsUrl && (
                                <a
                                  href={mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F3D7A] hover:text-[#C9A24A] transition-colors whitespace-nowrap"
                                >
                                  <MapPin className="w-3 h-3" />
                                  <span>Get directions</span>
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Direct Call Button (Desktop) */}
                {selectedOutlet?.phone && (
                  <a
                    href={`tel:${selectedOutlet.phone}`}
                    className="flex items-center gap-1 text-xs text-[#DCE4F3] hover:text-[#F6F4EE] font-semibold px-2.5 py-1.5 rounded-lg hover:bg-[#1F3D7A] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#8FA6D1]" />
                    <span>Call {selectedOutlet.phone}</span>
                  </a>
                )}
              </div>
            )}

            {/* Desktop Navigation Links & Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:flex items-center gap-1">
                <Link
                  to="/"
                  className={`text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors ${location.pathname === '/'
                    ? 'bg-[#1F3D7A] text-[#F6F4EE] font-bold'
                    : 'text-[#DCE4F3] hover:text-[#F6F4EE] hover:bg-[#1F3D7A]/50'
                    }`}
                >
                  Menu
                </Link>

                <Link
                  to="/outlets"
                  className={`text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors ${location.pathname === '/outlets'
                    ? 'bg-[#1F3D7A] text-[#F6F4EE] font-bold'
                    : 'text-[#DCE4F3] hover:text-[#F6F4EE] hover:bg-[#1F3D7A]/50'
                    }`}
                >
                  Outlets
                </Link>
              </div>

              {/* Cart Drawer Trigger - Primary Gold CTA */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 sm:px-3.5 sm:py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs sm:text-sm active:scale-95 transition-all flex items-center gap-2 border border-[#C9A24A] shadow-xs"
                aria-label="View Cart"
              >
                <ShoppingBag className="w-4 h-4 text-[#14295A]" />
                <span className="hidden md:inline font-bold">Cart</span>
                {cartCount > 0 && (
                  <span className="bg-[#14295A] text-[#E8CF8F] text-xs font-bold px-1.5 py-0.2 rounded-md">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile quick portal jump for Admin / Outlet users */}
              {isAuthenticated && user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="sm:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#D9744A] text-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </Link>
              )}
              {isAuthenticated && user?.role === 'outlet' && (
                <Link
                  to="/outlet"
                  className="sm:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#3F7D5C] text-white"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Portal</span>
                </Link>
              )}

              {/* User Account / Sign In */}
              {isAuthenticated ? (
                <div className="hidden sm:flex items-center gap-2">
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D9744A] text-white hover:opacity-90 transition-opacity"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-white" />
                      <span>Admin</span>
                    </Link>
                  )}
                  {user?.role === 'outlet' && (
                    <Link
                      to="/outlet"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3F7D5C] text-white hover:opacity-90 transition-opacity"
                    >
                      <Store className="w-3.5 h-3.5 text-white" />
                      <span>Outlet Portal</span>
                    </Link>
                  )}
                  <div className="flex items-center gap-1 text-xs font-semibold text-[#F6F4EE] bg-[#1F3D7A] px-2.5 py-1.5 rounded-lg border border-[#3A5BA0]">
                    <User className="w-3.5 h-3.5 text-[#DCE4F3]" />
                    <span>{user.name.split(' ')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-1.5 rounded-lg text-[#8FA6D1] hover:text-[#F6F4EE] hover:bg-[#1F3D7A] transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#3A5BA0] bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#F6F4EE] transition-colors shadow-xs"
                >
                  <User className="w-3.5 h-3.5 text-[#DCE4F3]" />
                  <span>Sign In</span>
                </Link>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar - Solid Navy 900 */}
      {!isAdmin && (
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#14295A] text-[#F6F4EE] border-t border-[#1F3D7A] shadow-2xl safe-area-pb">
          <div className="grid grid-cols-5 h-15 items-center px-1">

            {/* 1. Menu / Home */}
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-colors ${location.pathname === '/' ? 'text-[#F6F4EE] font-bold' : 'text-[#8FA6D1] hover:text-[#F6F4EE]'
                }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Menu</span>
            </Link>

            {/* 2. Outlets */}
            <Link
              to="/outlets"
              className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-colors ${location.pathname === '/outlets' ? 'text-[#F6F4EE] font-bold' : 'text-[#8FA6D1] hover:text-[#F6F4EE]'
                }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Outlets</span>
            </Link>

            {/* 3. Cart Button (Center Highlight) */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex flex-col items-center justify-center -mt-3 relative group"
            >
              <div className="w-11 h-11 rounded-full bg-[#C9A24A] text-[#14295A] border-2 border-[#E8CF8F] flex items-center justify-center shadow-md active:scale-95 transition-transform">
                <ShoppingBag className="w-5 h-5 text-[#14295A]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#14295A] text-[#E8CF8F] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-[#C9A24A]">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold text-[#DCE4F3] mt-0.5">Cart</span>
            </button>

            {/* 4. Direct Call */}
            {selectedOutlet?.phone ? (
              <a
                href={`tel:${selectedOutlet.phone}`}
                className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-[#DCE4F3] hover:text-[#F6F4EE]"
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setShowMobileOutletModal(true)}
                className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-[#8FA6D1]"
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </button>
            )}

            {/* 5. Account / Sign In */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={logout}
                className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-[#8FA6D1] hover:text-[#F6F4EE]"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold text-[#8FA6D1] hover:text-[#F6F4EE]"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )}

          </div>
        </nav>
      )}

      {/* Mobile Outlet Selector Bottom Sheet Modal */}
      {showMobileOutletModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#14295A]/70 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-[#F6F4EE] text-[#0F1E3D] w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-card max-h-[85vh] flex flex-col border border-[#8FA6D1]/40">

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DCE4F3]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#DCE4F3] text-[#14295A] flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#14295A] font-heading">Select Kitchen Outlet</h3>
                  <p className="text-[11px] text-[#3A5BA0]">Pick nearest branch for takeaway or dine-in</p>
                </div>
              </div>
              <button
                onClick={() => setShowMobileOutletModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#DCE4F3] text-[#3A5BA0] hover:text-[#14295A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* GPS Button */}
            <div className="py-3">
              <button
                onClick={() => {
                  detectLocation();
                  setShowMobileOutletModal(false);
                }}
                disabled={isLocating}
                className="w-full py-2.5 px-3 rounded-xl bg-[#DCE4F3] hover:bg-[#8FA6D1]/30 text-[#14295A] border border-[#8FA6D1] text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <Navigation className={`w-3.5 h-3.5 text-[#1F3D7A] ${isLocating ? 'animate-spin' : ''}`} />
                <span>{isLocating ? 'Detecting coordinates...' : 'Auto-Detect Closest Outlet (GPS)'}</span>
              </button>
            </div>

            {/* List */}
            <div className="space-y-2 overflow-y-auto max-h-72">
              {outlets.map((outlet) => {
                const isSelected = selectedOutlet?._id === outlet._id;
                const mapsUrl = getGoogleMapsSearchUrl(outlet);
                return (
                  <div
                    key={outlet._id}
                    className={`w-full p-3 rounded-xl border text-xs flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'border-[#1F3D7A] bg-[#DCE4F3] text-[#14295A]'
                        : 'border-[#8FA6D1]/50 hover:bg-white text-[#0F1E3D]'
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
                      <div className={isSelected ? 'font-bold truncate' : 'font-semibold truncate'}>
                        {outlet.name}
                      </div>
                      <div className="text-[11px] text-[#3A5BA0] line-clamp-1">{outlet.address}</div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F3D7A] hover:text-[#C9A24A] whitespace-nowrap"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Get directions</span>
                        </a>
                      )}
                      {isSelected && <Check className="w-4 h-4 text-[#1F3D7A] shrink-0" />}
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