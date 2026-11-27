import React, { useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Coffee,
  Boxes,
  ClipboardList,
  ArrowLeft,
  X,
  CupSoda,
  LogOut,
  Tags,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Categories', path: '/admin/categories', icon: Tags },
  { label: 'Outlet Management', path: '/admin/outlets', icon: Store },
  { label: 'Products Management', path: '/admin/products', icon: Coffee },
  { label: 'Inventory Management', path: '/admin/inventory', icon: Boxes },
  { label: 'Order Management', path: '/admin/orders', icon: ClipboardList },
];

/**
 * Responsive AdminSidebar supporting:
 * - Desktop (>=1024px): fixed 260px left sidebar
 * - Tablet (768-1023px): collapsed 72px icon rail with hover tooltips + expandable overlay
 * - Mobile (<768px): off-canvas slide-in drawer with backdrop, focus trap, Escape & swipe-left close
 */
export default function AdminSidebar({
  user,
  onLogout,
  mobileOpen,
  onMobileClose,
  tabletExpanded,
  onTabletToggle,
  hamburgerRef,
  badges = {},
}) {
  const location = useLocation();
  const drawerRef = useRef(null);
  const firstLinkRef = useRef(null);
  const touchStartX = useRef(null);
  const wasMobileOpen = useRef(false);

  // Close mobile drawer on route change
  useEffect(() => {
    if (mobileOpen) {
      onMobileClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Body scroll lock, focus management, Escape key, and focus trap for mobile drawer
  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      if (wasMobileOpen.current) {
        wasMobileOpen.current = false;
        hamburgerRef?.current?.focus();
      }
      return;
    }

    wasMobileOpen.current = true;
    document.body.style.overflow = 'hidden';

    // Move focus to the first nav link when drawer opens
    const focusTimer = setTimeout(() => {
      firstLinkRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onMobileClose();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileOpen, onMobileClose, hamburgerRef]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (deltaX < -50) {
      onMobileClose();
    }
  };

  const renderNavLinks = (collapsed = false, isMobile = false) => (
    <nav
      aria-label="Admin navigation"
      className="flex-1 overflow-y-auto p-3 space-y-1"
    >
      {ADMIN_NAV_ITEMS.map((item, idx) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? location.pathname === item.path
          : location.pathname.startsWith(item.path);
        const badgeCount = badges[item.path] ?? item.badge;

        return (
          <NavLink
            key={item.path}
            ref={isMobile && idx === 0 ? firstLinkRef : undefined}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={`group relative flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-between px-3'
            } min-h-[48px] rounded-lg text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-[#1F3D7A] text-[#FBF7EF] font-bold border-l-[3px] border-[#C9A24A] shadow-xs'
                : 'text-[#DCE4F3] hover:text-[#FBF7EF] hover:bg-[#1F3D7A]/50 border-l-[3px] border-transparent'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </span>

            {!collapsed && badgeCount !== undefined && badgeCount > 0 && (
              <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#C9A24A] text-[#14295A] shrink-0">
                {badgeCount}
              </span>
            )}

            {/* Hover tooltip for collapsed tablet rail */}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-2 px-2.5 py-1.5 rounded-md bg-[#0F1E3D] text-[#FBF7EF] text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg border border-[#3A5BA0] z-50">
                {item.label}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderFooter = (collapsed = false) => (
    <div className="shrink-0 p-3 border-t border-[#1F3D7A] space-y-2.5 bg-[#14295A]">
      {!collapsed ? (
        <>
          <div className="flex items-center justify-between text-xs px-1">
            <div className="min-w-0 pr-2">
              <div className="font-semibold text-[#F6F4EE] truncate font-heading">
                {user?.name || 'Operations Admin'}
              </div>
              <div className="text-[10px] text-[#8FA6D1] truncate">
                {user?.email || 'admin@dreambubbles.com'}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#DCE4F3] hover:text-[#F6F4EE] shrink-0 transition-colors border border-[#3A5BA0]"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#F6F4EE] text-xs font-semibold transition-colors border border-[#3A5BA0]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Customer Storefront</span>
          </Link>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onLogout}
            className="p-2.5 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#DCE4F3] hover:text-[#F6F4EE] transition-colors border border-[#3A5BA0]"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <Link
            to="/"
            className="p-2.5 rounded-lg bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#F6F4EE] transition-colors border border-[#3A5BA0]"
            title="Customer Storefront"
            aria-label="Customer Storefront"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Off-Canvas Drawer (<768px) */}
      <div
        className={`md:hidden fixed inset-0 z-50 ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          onClick={onMobileClose}
          className={`fixed inset-0 bg-[rgba(10,20,45,0.6)] backdrop-blur-[3px] transition-opacity duration-[250ms] motion-reduce:transition-none ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Drawer Panel */}
        <aside
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`fixed inset-y-0 left-0 w-[min(300px,85vw)] h-full bg-[#14295A] text-[#F6F4EE] flex flex-col border-r border-[#1F3D7A] shadow-2xl transform transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Fixed Header */}
          <div className="shrink-0 p-4 border-b border-[#1F3D7A] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#1F3D7A] text-[#F6F4EE] flex items-center justify-center border border-[#3A5BA0] shrink-0">
                <CupSoda className="w-4 h-4 text-[#F6F4EE]" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm tracking-tight text-[#F6F4EE] font-heading truncate">
                  Dream Bubbles
                </div>
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#C9A24A]">
                  Operations
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onMobileClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {renderNavLinks(false, true)}
          {renderFooter(false)}
        </aside>
      </div>

      {/* Tablet Overlay Backdrop when expanded (768px - 1023px) */}
      {tabletExpanded && (
        <div
          onClick={onTabletToggle}
          className="hidden md:block lg:hidden fixed inset-0 z-30 bg-[rgba(10,20,45,0.45)] backdrop-blur-[2px]"
          aria-hidden="true"
        />
      )}

      {/* Tablet (768-1023px) & Desktop (>=1024px) Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-[#14295A] text-[#F6F4EE] border-r border-[#1F3D7A] shrink-0 sticky top-0 h-screen shadow-card transition-all duration-200 motion-reduce:transition-none ${
          tabletExpanded
            ? 'md:fixed md:inset-y-0 md:left-0 md:z-40 md:w-[260px] lg:sticky lg:w-[260px]'
            : 'md:w-[72px] lg:w-[260px]'
        }`}
      >
        {/* Header */}
        <div className="shrink-0 p-4 border-b border-[#1F3D7A] flex items-center justify-between">
          <div className={`flex items-center gap-2.5 min-w-0 ${!tabletExpanded ? 'md:justify-center md:w-full lg:justify-start' : ''}`}>
            <div className="w-9 h-9 rounded-xl bg-[#1F3D7A] text-[#F6F4EE] flex items-center justify-center border border-[#3A5BA0] shadow-xs shrink-0">
              <CupSoda className="w-5 h-5 text-[#F6F4EE]" />
            </div>
            <div className={`${tabletExpanded ? 'block' : 'hidden lg:block'} min-w-0`}>
              <h1 className="font-bold text-sm tracking-tight text-[#F6F4EE] font-heading truncate">
                Dream Bubbles
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8FA6D1]">
                Operations Portal
              </span>
            </div>
          </div>

          {/* Tablet expand/collapse toggle */}
          <button
            type="button"
            onClick={onTabletToggle}
            className="hidden md:flex lg:hidden w-7 h-7 items-center justify-center rounded-md bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE] shrink-0 ml-1"
            aria-label={tabletExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            title={tabletExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {tabletExpanded ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Nav Links: collapsed on md when !tabletExpanded, full on lg */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className={tabletExpanded ? 'hidden' : 'hidden md:flex lg:hidden flex-1 flex-col min-h-0'}>
            {renderNavLinks(true, false)}
          </div>
          <div className={tabletExpanded ? 'flex flex-1 flex-col min-h-0' : 'hidden lg:flex flex-1 flex-col min-h-0'}>
            {renderNavLinks(false, false)}
          </div>
        </div>

        {/* Footer */}
        <div className={tabletExpanded ? 'hidden' : 'hidden md:block lg:hidden'}>
          {renderFooter(true)}
        </div>
        <div className={tabletExpanded ? 'block' : 'hidden lg:block'}>
          {renderFooter(false)}
        </div>
      </aside>
    </>
  );
}
