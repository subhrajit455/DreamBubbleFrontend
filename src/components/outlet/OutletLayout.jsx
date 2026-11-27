import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Outlet, useNavigate, useSearchParams, useOutletContext } from 'react-router-dom';
import { Menu, CupSoda, RefreshCw, Store, Bell, BellOff, Volume2, X } from 'lucide-react';
import api from '../../api/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import OutletSidebar from './OutletSidebar';

export function useOutletPortal() {
  return useOutletContext();
}

// Synthesizer Web Audio API chime for kitchen incoming orders
export function playKitchenOrderChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    // Cheerful kitchen notification chime (C5 -> E5 -> G5)
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0, now + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.35, now + idx * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.5);
    });
  } catch (err) {
    console.warn('AudioContext chime error:', err);
  }
}

export default function OutletLayout() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAdmin, assignedOutlet, logout, updateAssignedOutlet } = useAuth();
  const { toast } = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [tabletExpanded, setTabletExpanded] = useState(false);
  const hamburgerRef = useRef(null);

  const [allOutlets, setAllOutlets] = useState([]);
  const [activeOutlet, setActiveOutlet] = useState(assignedOutlet || null);
  const [loadingBranch, setLoadingBranch] = useState(true);
  const [badges, setBadges] = useState({});

  // Push notifications state
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('dream_bubbles_order_sound') !== 'false';
  });
  const [notifPermission, setNotifPermission] = useState(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [incomingOrderAlert, setIncomingOrderAlert] = useState(null);

  const seenOrderIdsRef = useRef(new Set());
  const initialOrdersLoadedRef = useRef(false);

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

  // Request browser Notification permission
  const handleEnablePushNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const res = await Notification.requestPermission();
        setNotifPermission(res);
        if (res === 'granted') {
          toast.success('Web Push Notifications enabled! You will be alerted when new orders arrive.');
          playKitchenOrderChime();
        } else {
          toast.info('Notifications not granted. Audio chime alerts will still sound.');
        }
      } catch (err) {
        console.warn('Error requesting notification permission:', err);
      }
    }
  };

  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    localStorage.setItem('dream_bubbles_order_sound', String(nextVal));
    if (nextVal) {
      playKitchenOrderChime();
      toast.success('Kitchen order sound chime enabled.');
    } else {
      toast.info('Kitchen order sound muted.');
    }
  };

  // Poll for incoming orders every 5-6 seconds for live alerts
  useEffect(() => {
    if (!resolvedOutletId) return;

    let isMounted = true;
    const checkNewOrders = async () => {
      try {
        const params = isAdmin
          ? { outletId: resolvedOutletId, limit: 15 }
          : { limit: 15 };
        const res = await api.getOutletOrders(params);

        if (!isMounted || !res.success || !Array.isArray(res.data)) return;

        const currentOrders = res.data;

        // If this is the initial load, record all existing order IDs so we don't alert for old orders
        if (!initialOrdersLoadedRef.current) {
          currentOrders.forEach((o) => seenOrderIdsRef.current.add(o._id));
          initialOrdersLoadedRef.current = true;
          return;
        }

        // Find newly arrived orders that are Pending or Confirmed
        const newlyArrived = currentOrders.filter(
          (o) => !seenOrderIdsRef.current.has(o._id) && (o.status === 'Pending' || o.status === 'Confirmed')
        );

        if (newlyArrived.length > 0) {
          const latest = newlyArrived[0];

          // Play Audio chime
          if (soundEnabled) {
            playKitchenOrderChime();
          }

          // Trigger OS Web Notification
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              const notif = new Notification(`🔔 New Customer Order #${latest.orderNumber}`, {
                body: `${latest.customerName} ordered ₹${latest.totalAmount} (${latest.orderType})`,
                icon: '/favicon.ico',
                tag: latest._id,
              });
              notif.onclick = () => {
                window.focus();
                navigate('/outlet/orders');
              };
            } catch (e) {
              console.warn('Desktop notification error:', e);
            }
          }

          // Show floating layout banner & toast
          setIncomingOrderAlert(latest);
          toast.success(`🔔 New Order #${latest.orderNumber} from ${latest.customerName} (₹${latest.totalAmount})`);

          // Mark as seen
          newlyArrived.forEach((o) => seenOrderIdsRef.current.add(o._id));

          // Refresh badge counts
          setBadges((prev) => ({
            ...prev,
            '/outlet/orders': (prev['/outlet/orders'] || 0) + newlyArrived.length,
          }));
        }
      } catch (err) {
        // Silently catch background polling errors
      }
    };

    const interval = setInterval(checkNewOrders, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [resolvedOutletId, isAdmin, soundEnabled, toast, navigate]);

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
    playKitchenOrderChime,
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative z-10">
      {/* Incoming Order Floating Banner Notification */}
      {incomingOrderAlert && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-[#3F7D5C] text-white px-4 py-2.5 shadow-xl border-b-2 border-[#E8CF8F] flex items-center justify-between gap-3 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl animate-bounce shrink-0">🔔</span>
            <div className="min-w-0">
              <span className="font-bold text-xs sm:text-sm font-heading">
                NEW CUSTOMER ORDER #{incomingOrderAlert.orderNumber}!
              </span>
              <span className="text-xs text-[#E8CF8F] ml-2 font-medium truncate inline-block">
                {incomingOrderAlert.customerName} • ₹{incomingOrderAlert.totalAmount} ({incomingOrderAlert.orderType})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                navigate('/outlet/orders');
                setIncomingOrderAlert(null);
              }}
              className="px-3 py-1 bg-[#FBF7EF] hover:bg-[#F3EADB] text-[#14295A] rounded-lg text-xs font-bold shadow-xs transition-colors"
            >
              View Order →
            </button>
            <button
              type="button"
              onClick={() => setIncomingOrderAlert(null)}
              className="p-1 hover:bg-white/20 rounded text-white"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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

        {/* Quick notification actions in mobile header */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            className={`p-1.5 rounded-lg border text-xs font-semibold ${
              soundEnabled
                ? 'bg-[#1F3D7A] border-[#3A5BA0] text-[#E8CF8F]'
                : 'bg-transparent border-gray-600 text-gray-400'
            }`}
            title={soundEnabled ? 'Mute Order Chime' : 'Enable Order Chime'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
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
        {/* Top Control Bar for Sound & Push Notifications */}
        <div className="mb-4 bg-[#FBF7EF] border border-[#E2D3B8] p-3 rounded-card shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs text-[#14295A]">
          <div className="flex items-center gap-2 font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse"></span>
            <span>Live Kitchen Push Alerts:</span>
            <span className="text-[#3A5BA0] font-normal">Sound &amp; Browser notifications active for new customer orders</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border transition-colors ${
                soundEnabled
                  ? 'bg-[#EBF7EE] border-[#3F7D5C]/40 text-[#3F7D5C]'
                  : 'bg-gray-100 border-gray-300 text-gray-500'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Sound: ON' : 'Sound: OFF'}</span>
            </button>

            {notifPermission !== 'granted' && (
              <button
                type="button"
                onClick={handleEnablePushNotifications}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-[#14295A] hover:bg-[#1F3D7A] text-white shadow-2xs"
              >
                <Bell className="w-3.5 h-3.5 text-[#E8CF8F]" />
                <span>Enable Desktop Push</span>
              </button>
            )}

            <button
              type="button"
              onClick={playKitchenOrderChime}
              className="px-2 py-1 rounded-md text-[11px] font-semibold bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] hover:bg-[#E2D3B8]"
              title="Test chime sound"
            >
              Test Chime 🔔
            </button>
          </div>
        </div>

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
