import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  ArrowRight,
  Store,
  AlertTriangle,
  TrendingUp,
  Phone,
  MessageCircle,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import { useAdminPortal } from './AdminLayout';

const STATUS_BADGE = {
  Pending: 'bg-[#C9A24A]/20 text-[#9C7A2E] border border-[#C9A24A]/50',
  Confirmed: 'bg-[#DCE4F3] text-[#14295A] border border-[#8FA6D1]',
  Preparing: 'bg-[#D9744A]/15 text-[#D9744A] border border-[#D9744A]/35',
  Delivered: 'bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/35',
  Cancelled: 'bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/35',
};

const PIPELINE_STEPS = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Delivered',
  'Cancelled',
];

export default function AdminDashboard() {
  const { toast } = useToast();
  const adminPortal = useAdminPortal();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load operations metrics.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      toast.success(`Order updated to ${newStatus}.`);
      await Promise.all([
        fetchStats(),
        adminPortal?.refreshAdminContext?.(),
      ]);
    } catch (err) {
      toast.error(err.message || 'Failed to update order status.');
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-[#DCE4F3]">
        <RefreshCw className="w-5 h-5 animate-spin text-[#DCE4F3]" />
        <span className="text-xs font-semibold">Loading operations metrics...</span>
      </div>
    );
  }

  const s = stats || {
    totalRevenue: 0,
    todayRevenue: 0,
    todayOrders: 0,
    totalOrders: 0,
    activeOrders: 0,
    activeOutlets: 0,
    totalOutlets: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    pendingOrders: 0,
    statusBreakdown: {},
    channelBreakdown: {},
    recentOrders: [],
    outletSales: [],
    topProducts: [],
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Card (Matching OutletDashboard) */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
              Operations Dashboard
            </h1>
            <span className="px-2 py-0.5 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[10px] font-mono font-bold text-[#9C7A2E]">
              HQ ADMIN
            </span>
          </div>
          <p className="text-xs text-[#3A5BA0] flex items-center gap-2 flex-wrap">
            <span>Multi-outlet live orders, kitchen dispatch, and inventory alerts across all branches.</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/outlet"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EADB] hover:bg-[#E2D3B8] border border-[#E2D3B8] text-[#14295A] text-xs font-bold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#9C7A2E]" />
            <span>Outlet Portal</span>
          </Link>

          <button
            type="button"
            onClick={fetchStats}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#FBF7EF] text-xs font-semibold transition-colors shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#FBF7EF] text-[#14295A] p-4 sm:p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-1.5">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Total Revenue
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            ₹{(s.totalRevenue || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-[#3F7D5C] font-semibold">
            ₹{(s.todayRevenue || 0).toLocaleString()} today ({s.todayOrders || 0} order{s.todayOrders === 1 ? '' : 's'})
          </p>
        </div>

        <div className="bg-[#FBF7EF] text-[#14295A] p-4 sm:p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-1.5">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Active Kitchen Queue
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.activeOrders ?? s.pendingOrders ?? 0}
          </div>
          <p className="text-[11px] text-[#9C7A2E] font-semibold">
            {s.pendingOrders || 0} awaiting confirmation
          </p>
        </div>

        <div className="bg-[#FBF7EF] text-[#14295A] p-4 sm:p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-1.5">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Active Outlets
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.activeOutlets || 0} / {s.totalOutlets || s.activeOutlets || 0}
          </div>
          <p className="text-[11px] text-[#3A5BA0] font-medium">
            Across {s.totalOrders || 0} total orders
          </p>
        </div>

        <div className="bg-[#FBF7EF] text-[#14295A] p-4 sm:p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-1.5">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Stock Alerts
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.lowStockCount || 0}
          </div>
          <p className="text-[11px] font-medium">
            {s.lowStockCount > 0 ? (
              <Link
                to="/admin/inventory"
                className="text-[#D9744A] hover:underline font-bold inline-flex items-center gap-1"
              >
                <AlertTriangle className="w-3 h-3" />
                <span>{s.outOfStockCount || 0} sold out — restock →</span>
              </Link>
            ) : (
              <span className="text-[#3F7D5C] font-semibold">All items well stocked</span>
            )}
          </p>
        </div>
      </div>

      {/* Quick Navigation Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to="/admin/outlets"
          className="p-4 rounded-card bg-[#FBF7EF] border border-[#E2D3B8] hover:border-[#C9A24A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>1. Outlet Management</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#9C7A2E] group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">
            Manage kitchen addresses, timings, and branch status
          </p>
        </Link>

        <Link
          to="/admin/products"
          className="p-4 rounded-card bg-[#FBF7EF] border border-[#E2D3B8] hover:border-[#C9A24A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>2. Products Catalog</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#9C7A2E] group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">
            Configure pricing, categories, tags &amp; food photos
          </p>
        </Link>

        <Link
          to="/admin/inventory"
          className="p-4 rounded-card bg-[#FBF7EF] border border-[#E2D3B8] hover:border-[#C9A24A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>3. Inventory Control</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#9C7A2E] group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">
            Track stock levels, CSV bulk upload &amp; low-stock alerts
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="p-4 rounded-card bg-[#FBF7EF] border border-[#E2D3B8] hover:border-[#C9A24A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>4. Orders Dispatch</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#9C7A2E] group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">
            Monitor real-time incoming kitchen orders across outlets
          </p>
        </Link>
      </div>

      {/* Pipeline + Channel Breakdown + Top Sellers / Outlet Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#14295A] font-heading">Order Pipeline</h2>
            <span className="text-[11px] text-[#3A5BA0] font-semibold">All time status mix</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {PIPELINE_STEPS.map((st) => (
              <div
                key={st}
                className="p-3 rounded-xl bg-white border border-[#E2D3B8] flex items-center justify-between"
              >
                <span className="text-[11px] font-semibold text-[#3A5BA0]">{st}</span>
                <span className="text-sm font-bold text-[#14295A] font-heading">
                  {s.statusBreakdown?.[st] || 0}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2D3B8] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { key: 'WhatsApp', label: 'WhatsApp', icon: MessageCircle, color: 'text-[#3F7D5C]' },
              { key: 'Call', label: 'Phone / Walk-In', icon: Phone, color: 'text-[#1F3D7A]' },
              { key: 'Online', label: 'Online Web', icon: Globe, color: 'text-[#9C7A2E]' },
            ].map((ch) => {
              const Icon = ch.icon;
              const info = s.channelBreakdown?.[ch.key] || { count: 0, revenue: 0 };
              return (
                <div key={ch.key} className="p-2.5 rounded-lg bg-[#F3EADB] border border-[#E2D3B8]">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#14295A]">
                    <Icon className={`w-3.5 h-3.5 ${ch.color}`} />
                    <span>{ch.label}</span>
                  </div>
                  <div className="text-xs font-bold text-[#14295A] mt-1">
                    {info.count} orders • ₹{(info.revenue || 0).toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#14295A] font-heading flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#9C7A2E]" />
              <span>{s.topProducts?.length > 0 ? 'Top Sellers (30 Days)' : 'Outlet Sales Breakdown'}</span>
            </h2>
            <Store className="w-4 h-4 text-[#8FA6D1]" />
          </div>

          {s.topProducts?.length > 0 ? (
            <div className="space-y-2">
              {s.topProducts.map((item, idx) => (
                <div
                  key={item._id || item.name || idx}
                  className="p-2.5 rounded-lg bg-white border border-[#E2D3B8] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-[#F3EADB] border border-[#E2D3B8] text-[10px] font-bold text-[#9C7A2E] flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-[#14295A] truncate">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-[#14295A]">{item.quantitySold} sold</div>
                    <div className="text-[10px] text-[#3A5BA0]">₹{(item.revenue || 0).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : s.outletSales?.length > 0 ? (
            <div className="space-y-2">
              {s.outletSales.map((outlet, idx) => (
                <div
                  key={outlet._id || outlet.outletName || idx}
                  className="p-2.5 rounded-lg bg-white border border-[#E2D3B8] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#14295A] truncate">{outlet.outletName}</div>
                    <div className="text-[10px] text-[#3A5BA0] truncate">{outlet.city}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-[#14295A]">₹{(outlet.revenue || 0).toLocaleString()}</div>
                    <div className="text-[10px] text-[#3A5BA0]">{outlet.orderCount} orders</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#3A5BA0]">
              No completed orders recorded in the last 30 days.
            </div>
          )}
        </div>
      </div>

      {/* Recent Customer Orders */}
      <div className="bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-card overflow-hidden">
        <div className="p-4 border-b border-[#E2D3B8] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#14295A] font-heading">Recent Customer Orders</h2>
            <p className="text-[11px] text-[#3A5BA0]">
              Live queue across all active kitchen locations
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-[#1F3D7A] hover:text-[#9C7A2E] inline-flex items-center gap-1"
          >
            <span>Open Dispatch Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3EADB] text-[#14295A] font-bold border-b border-[#E2D3B8]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Outlet</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D3B8]/60">
              {s.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-[#3A5BA0]">
                    No recent orders.
                  </td>
                </tr>
              ) : (
                s.recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-[#F3EADB]/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#14295A]">
                      #{ord.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#14295A]">{ord.customerName}</div>
                      <div className="text-[11px] text-[#3A5BA0]">{ord.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#14295A] font-heading">{ord.outlet?.name || '—'}</div>
                      <div className="text-[10px] text-[#3A5BA0]">{ord.outlet?.city || ''}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#14295A]">{ord.orderType}</span>
                      <span className="block text-[10px] text-[#3A5BA0]">via {ord.channel}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#14295A]">₹{ord.totalAmount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          STATUS_BADGE[ord.status] || 'bg-[#F3EADB] text-[#14295A]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Update status for ${ord.orderNumber}`}
                        value={ord.status}
                        onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                        className="bg-white border border-[#E2D3B8] text-[#14295A] font-semibold text-xs rounded-lg px-2.5 py-1.5 focus:border-[#C9A24A] focus:outline-none"
                      >
                        {PIPELINE_STEPS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
