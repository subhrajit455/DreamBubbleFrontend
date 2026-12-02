import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, Outlet, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Menu, CupSoda } from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import AdminSidebar from './AdminSidebar';

export function useAdminPortal() {
  return useOutletContext();
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [tabletExpanded, setTabletExpanded] = useState(false);
  const hamburgerRef = useRef(null);

  const [summary, setSummary] = useState({
    activeOutlets: 0,
    totalOutlets: 0,
    activeOrders: 0,
  });
  const [badges, setBadges] = useState({});

  const refreshAdminContext = useCallback(async () => {
    try {
      const res = await api.getDashboardStats();
      if (res.success && res.data) {
        const { activeOutlets, totalOutlets, activeOrders, pendingOrders, lowStockCount } = res.data;
        setSummary({
          activeOutlets: activeOutlets || 0,
          totalOutlets: totalOutlets || activeOutlets || 0,
          activeOrders: activeOrders ?? pendingOrders ?? 0,
        });
        setBadges({
          '/admin/orders': activeOrders ?? pendingOrders ?? 0,
          '/admin/inventory': lowStockCount || 0,
        });
      }
    } catch (err) {
      console.error('Failed to refresh admin portal context:', err);
    }
  }, []);

  useEffect(() => {
    refreshAdminContext();
  }, [refreshAdminContext]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative z-10">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#14295A] text-[#F6F4EE] px-4 py-3 border-b border-[#1F3D7A] flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            ref={hamburgerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg bg-[#1F3D7A] text-[#DCE4F3] hover:text-[#F6F4EE]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#1F3D7A] text-[#E8CF8F] flex items-center justify-center border border-[#3A5BA0] shrink-0">
              <CupSoda className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-[#F6F4EE] font-heading truncate">
                Dream Bubbles
              </div>
              <div className="text-[10px] text-[#C9A24A] font-semibold">
                Operations Portal
              </div>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="text-xs text-[#DCE4F3] hover:text-[#F6F4EE] flex items-center gap-1 font-semibold bg-[#1F3D7A] px-2.5 py-1.5 rounded-lg border border-[#3A5BA0] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Storefront</span>
        </Link>
      </div>

      <AdminSidebar
        user={user}
        summary={summary}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        tabletExpanded={tabletExpanded}
        onTabletToggle={() => setTabletExpanded((prev) => !prev)}
        hamburgerRef={hamburgerRef}
        badges={badges}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <Outlet context={{ refreshAdminContext }} />
      </main>
    </div>
  );
}
