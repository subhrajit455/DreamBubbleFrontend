import React, { useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Coffee,
  Boxes,
  ClipboardList,
  ArrowLeft,
  Menu,
  X,
  CupSoda,
  LogOut,
  User,
  Tags,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'Categories', path: '/admin/categories', icon: Tags },
    { name: 'Outlet Management', path: '/admin/outlets', icon: Store },
    { name: 'Products Management', path: '/admin/products', icon: Coffee },
    { name: 'Inventory Management', path: '/admin/inventory', icon: Boxes },
    { name: 'Order Management', path: '/admin/orders', icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative z-10">
      
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#14295A] text-[#F6F4EE] px-4 py-3 border-b border-[#1F3D7A] flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE]"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#1F3D7A] text-[#F6F4EE] flex items-center justify-center border border-[#3A5BA0]">
              <CupSoda className="w-4 h-4 text-[#F6F4EE]" />
            </div>
            <div>
              <span className="font-bold text-xs text-[#F6F4EE] font-heading">Dream Bubbles</span>
              <span className="ml-1.5 text-[10px] bg-[#1F3D7A] text-[#DCE4F3] font-semibold px-1.5 py-0.5 rounded border border-[#3A5BA0]">
                Operations
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="text-xs text-[#DCE4F3] hover:text-[#F6F4EE] flex items-center gap-1 font-semibold bg-[#1F3D7A] px-2.5 py-1 rounded-lg border border-[#3A5BA0]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Storefront</span>
        </Link>
      </div>

      {/* Mobile Navigation Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#14295A] border-b border-[#1F3D7A] px-4 py-3 space-y-1 z-30 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#1F3D7A] text-[#F6F4EE] font-bold border border-[#3A5BA0]'
                    : 'text-[#DCE4F3] hover:text-[#F6F4EE] hover:bg-[#1F3D7A]/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>
      )}

      {/* Desktop Sidebar - Solid Navy 900 */}
      <aside className="hidden md:flex w-64 bg-[#14295A] text-[#F6F4EE] flex-shrink-0 flex-col justify-between border-r border-[#1F3D7A] sticky top-0 h-screen shadow-card">
        <div>
          {/* Logo & Header */}
          <div className="p-5 border-b border-[#1F3D7A] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1F3D7A] text-[#F6F4EE] flex items-center justify-center border border-[#3A5BA0] shadow-xs">
                <CupSoda className="w-5 h-5 text-[#F6F4EE]" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight text-[#F6F4EE] font-heading">
                  Dream Bubbles
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8FA6D1]">
                  Operations Portal
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#1F3D7A] text-[#FBF7EF] font-bold border-l-4 border-[#C9A24A] shadow-xs'
                      : 'text-[#DCE4F3] hover:text-[#FBF7EF] hover:bg-[#1F3D7A]/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Switcher */}
        <div className="p-4 border-t border-[#1F3D7A] space-y-2.5 bg-[#14295A]">
          <div className="flex items-center justify-between text-xs">
            <div className="min-w-0 pr-2">
              <div className="font-semibold text-[#F6F4EE] truncate font-heading">{user?.name || 'Operations Admin'}</div>
              <div className="text-[10px] text-[#8FA6D1] truncate">{user?.email || 'admin@dreambubbles.com'}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#DCE4F3] hover:text-[#F6F4EE] shrink-0 transition-colors border border-[#3A5BA0]"
              title="Sign Out"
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
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <Outlet />
      </main>

    </div>
  );
}