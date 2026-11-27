import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useNavigate, useSearchParams, useOutletContext } from 'react-router-dom';
import { Menu, CupSoda, RefreshCw, Store } from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import OutletSidebar from './OutletSidebar';

export function useOutletPortal() {
  return useOutletContext();
}

export default function OutletLayout() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAdmin, assignedOutlet, logout, updateAssignedOutlet } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [tabletExpanded, setTabletExpanded] = useState(false);
  const hamburgerRef = useRef(null);

  const [allOutlets, setAllOutlets] = useState([]);
  const [activeOutlet, setActiveOutlet] = useState(assignedOutlet || null);
  const [loadingBranch, setLoadingBranch] = useState(true);
  const [badges, setBadges] = useState({});

  const urlOutletId = searchParams.get('outletId');
  const resolvedOutletId = isAdmin
    ? urlOutletId || activeOutlet?._id || allOutlets[0]?._id || ''
    : assignedOutlet?._id || assignedOutlet || '';

  const outletParams = isAdmin && resolvedOutletId ? { outletId: resolvedOutletId } : {};

  // For Admin preview: load outlets list so Admin can switch branch
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    api
      .getOutlets()
      .then((res) => {
        if (cancelled) return;
        if (res.success && Array.isArray(res.data)) {
          setAllOutlets(res.data);
          const match =
            res.data.find((o) => o._id === urlOutletId) || res.data[0] || null;
          if (match) {
            setActiveOutlet(match);
            if (!urlOutletId) {
              setSearchParams({ outletId: match._id }, { replace: true });
            }
          }
        }
      })
      .catch((err) => console.error('Failed to load outlets for preview:', err))
      .finally(() => {
        if (!cancelled) setLoadingBranch(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, urlOutletId, setSearchParams]);

  const refreshOutletContext = useCallback(async () => {
    if (!resolvedOutletId) {
      setLoadingBranch(false);
      return;
    }

    try {
      const params = isAdmin ? { outletId: resolvedOutletId } : {};
      const dashRes = await api.getOutletDashboard(params);
      if (dashRes.success && dashRes.data) {
        const { outlet, activeOrders, lowStockCount } = dashRes.data;
        if (outlet) {
          setActiveOutlet(outlet);
          if (!isAdmin) {
            updateAssignedOutlet(outlet);
          }
        }
        setBadges({
          '/outlet/orders': activeOrders || 0,
          '/outlet/inventory': lowStockCount || 0,
        });
      }
    } catch (err) {
      console.error('Failed to refresh outlet portal context:', err);
    } finally {
      setLoadingBranch(false);
    }
  }, [resolvedOutletId, isAdmin, updateAssignedOutlet]);

  useEffect(() => {
    refreshOutletContext();
  }, [refreshOutletContext]);

  const handleSelectPreviewOutlet = (nextId) => {
    const found = allOutlets.find((o) => o._id === nextId);
    if (found) setActiveOutlet(found);
    setSearchParams({ outletId: nextId });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const portalContext = {
    activeOutlet,
    outletId: resolvedOutletId,
    outletParams,
    isAdminPreview: isAdmin,
    setActiveOutlet: (nextOutlet) => {
      setActiveOutlet(nextOutlet);
      if (!isAdmin) {
        updateAssignedOutlet(nextOutlet);
      } else {
        setAllOutlets((prev) =>
          prev.map((o) => (o._id === nextOutlet._id ? nextOutlet : o))
        );
      }
    },
    refreshOutletContext,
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
                {activeOutlet?.name || 'Outlet Portal'}
              </div>
              <div className="text-[10px] text-[#C9A24A] font-semibold">
                {activeOutlet?.isActive !== false ? 'Open • Accepting Orders' : 'Paused'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <OutletSidebar
        user={user}
        activeOutlet={activeOutlet}
        allOutlets={allOutlets}
        isAdminPreview={isAdmin}
        onSelectPreviewOutlet={handleSelectPreviewOutlet}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        tabletExpanded={tabletExpanded}
        onTabletToggle={() => setTabletExpanded((prev) => !prev)}
        hamburgerRef={hamburgerRef}
        badges={badges}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
        {loadingBranch && !activeOutlet ? (
          <div className="flex items-center justify-center py-20 gap-2 text-[#DCE4F3]">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="text-xs font-semibold">Loading outlet workspace...</span>
          </div>
        ) : !resolvedOutletId ? (
          <div className="max-w-md mx-auto mt-16 bg-[#FBF7EF] text-[#14295A] p-6 rounded-card border border-[#E2D3B8] shadow-card text-center space-y-2">
            <Store className="w-8 h-8 mx-auto text-[#9C7A2E]" />
            <h2 className="text-base font-bold font-heading">No Outlets Found</h2>
            <p className="text-xs text-[#3A5BA0]">
              Create an outlet in the Admin Portal first to preview its outlet dashboard.
            </p>
          </div>
        ) : (
          <Outlet context={portalContext} />
        )}
      </main>
    </div>
  );
}
