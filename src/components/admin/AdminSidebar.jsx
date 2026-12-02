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
  ChevronRight,
  ChevronLeft,
  Tags,
  ShieldCheck,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Categories', path: '/admin/categories', icon: Tags },
  { label: 'Outlet Management', path: '/admin/outlets', icon: Store },
  { label: 'Products Management', path: '/admin/products', icon: Coffee },
  { label: 'Inventory Management', path: '/admin/inventory', icon: Boxes },
  { label: 'Order Management', path: '/admin/orders', icon: ClipboardList },
];

export default function AdminSidebar({
  user,
  summary = {},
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

  useEffect(() => {
    if (mobileOpen) {
      onMobileClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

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
          'a[href], button:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

  const activeOutlets = summary.activeOutlets ?? 0;
  const totalOutlets = summary.totalOutlets ?? activeOutlets;

  const renderOperationsCard = (collapsed = false) => {
    if (collapsed) {
      return (
        <div className="px-2 py-2.5 border-b border-[#1F3D7A] flex justify-center">
          <span
            title={`Operations: ${activeOutlets}/${totalOutlets} outlets active`}
            className="w-3 h-3 rounded-full ring-2 ring-[#1F3D7A] bg-[#3F7D5C]"
          />
        </div>
      );
    }

    return (
      <div className="p-3 border-b border-[#1F3D7A]">
        <div className="p-2.5 rounded-lg bg-[#1F3D7A]/70 border border-[#3A5BA0]/80 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8CF8F] truncate">
              HQ Operations
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 bg-[#3F7D5C]/25 text-[#A7E3C0] border border-[#3F7D5C]/50">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3F7D5C]" />
              <span>Live</span>
            </span>
          </div>
          <div className="font-bold text-xs text-[#FBF7EF] font-heading truncate">
            {activeOutlets} / {totalOutlets} Outlets Active
          </div>
          <div className="text-[10px] text-[#DCE4F3] truncate">
            {summary.activeOrders || 0} active orders in queue
          </div>
        </div>
      </div>
    );
  };

  const renderNavLinks = (collapsed = false, isMobile = false) => (
    <nav aria-label="Admin portal navigation" className="flex-1 overflow-y-auto p-3 space-y-1">
      {ADMIN_NAV_ITEMS.map((item, idx) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? location.pathname === item.path
          : location.pathname.startsWith(item.path);
        const badgeCount = badges[item.path];

        return (
          <NavLink
            key={item.path}
            ref={isMobile && idx === 0 ? firstLinkRef : undefined}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={`group relative flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-between px-3'
            } min-h-[46px] rounded-lg text-xs font-semibold transition-colors ${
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

            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-2 px-2.5 py-1.5 rounded-md bg-[#0F1E3D] text-[#FBF7EF] text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg border border-[#3A5BA0] z-50">
                {item.label}
                {badgeCount > 0 ? ` (${badgeCount})` : ''}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  const renderFooter = (collapsed = false) => (
    <div className="shrink-0 p-3 border-t border-[#1F3D7A] space-y-2 bg-[#14295A]">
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
            to="/outlet"
            className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] text-xs font-bold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Preview Outlet Portal</span>
          </Link>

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
            to="/outlet"
            className="p-2.5 rounded-lg bg-[#C9A24A] text-[#14295A]"
            title="Preview Outlet Portal"
            aria-label="Preview Outlet Portal"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>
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
        <div
          onClick={onMobileClose}
          className={`fixed inset-0 bg-[rgba(10,20,45,0.6)] backdrop-blur-[3px] transition-opacity duration-[250ms] ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Admin portal navigation"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`fixed inset-y-0 left-0 w-[min(300px,85vw)] h-full bg-[#14295A] text-[#F6F4EE] flex flex-col border-r border-[#1F3D7A] shadow-2xl transform transition-transform duration-[250ms] ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="shrink-0 p-4 border-b border-[#1F3D7A] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#1F3D7A] text-[#E8CF8F] flex items-center justify-center border border-[#3A5BA0] shrink-0">
                <CupSoda className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm tracking-tight text-[#F6F4EE] font-heading truncate">
                  Dream Bubbles
                </div>
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#C9A24A]">
                  Operations Portal
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onMobileClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE]"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {renderOperationsCard(false)}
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

      {/* Tablet & Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-[#14295A] text-[#F6F4EE] border-r border-[#1F3D7A] shrink-0 sticky top-0 h-screen shadow-card transition-all duration-200 ${
          tabletExpanded
            ? 'md:fixed md:inset-y-0 md:left-0 md:z-40 md:w-[260px] lg:sticky lg:w-[260px]'
            : 'md:w-[72px] lg:w-[260px]'
        }`}
      >
        <div className="shrink-0 p-4 border-b border-[#1F3D7A] flex items-center justify-between">
          <div
            className={`flex items-center gap-2.5 min-w-0 ${
              !tabletExpanded ? 'md:justify-center md:w-full lg:justify-start' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-[#1F3D7A] text-[#E8CF8F] flex items-center justify-center border border-[#3A5BA0] shadow-xs shrink-0">
              <CupSoda className="w-5 h-5" />
            </div>
            <div className={`${tabletExpanded ? 'block' : 'hidden lg:block'} min-w-0`}>
              <h1 className="font-bold text-sm tracking-tight text-[#F6F4EE] font-heading truncate">
                Dream Bubbles
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C9A24A]">
                Operations Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onTabletToggle}
            className="hidden md:flex lg:hidden w-7 h-7 items-center justify-center rounded-md bg-[#1F3D7A]/70 hover:bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE] shrink-0 ml-1"
            aria-label={tabletExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {tabletExpanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Operations summary */}
        <div className={tabletExpanded ? 'hidden' : 'hidden md:block lg:hidden'}>
          {renderOperationsCard(true)}
        </div>
        <div className={tabletExpanded ? 'block' : 'hidden lg:block'}>
          {renderOperationsCard(false)}
        </div>

        {/* Nav links */}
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
