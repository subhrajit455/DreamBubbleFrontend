import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Store,
  AlertTriangle,
  RefreshCw,
  Clock,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/apiClient';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.getDashboardStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      fetchStats();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-[#DCE4F3]">
        <RefreshCw className="w-5 h-5 animate-spin text-[#DCE4F3]" />
        <span className="text-xs font-semibold">Loading operations metrics...</span>
      </div>
    );
  }

  const s = stats || {
    totalRevenue: 0,
    totalOrders: 0,
    activeOutlets: 0,
    lowStockCount: 0,
    statusBreakdown: {},
    recentOrders: [],
    outletSales: [],
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Top Header - In Solid Surface Card for High Contrast */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] p-5 rounded-card border border-[#8FA6D1]/40 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Operations Dashboard
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Multi-outlet live orders, kitchen dispatch, and inventory alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStats}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#F6F4EE] text-xs font-semibold transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#DCE4F3]" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Metrics Cards Grid - Solid Cream Surfaces */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        
        {/* Card 1: Revenue */}
        <div className="bg-[#F6F4EE] text-[#0F1E3D] p-4 sm:p-5 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Total Revenue
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            ₹{s.totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#0F1E3D]/80 font-medium">
            From confirmed orders
          </p>
        </div>

        {/* Card 2: Total Orders */}
        <div className="bg-[#F6F4EE] text-[#0F1E3D] p-4 sm:p-5 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Total Orders
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.totalOrders}
          </div>
          <p className="text-[11px] text-[#0F1E3D]/80 font-medium">
            {s.pendingOrders || 0} currently pending
          </p>
        </div>

        {/* Card 3: Active Outlets */}
        <div className="bg-[#F6F4EE] text-[#0F1E3D] p-4 sm:p-5 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Active Outlets
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.activeOutlets} / {s.totalOutlets || s.activeOutlets}
          </div>
          <p className="text-[11px] text-[#0F1E3D]/80 font-medium">
            Accepting orders
          </p>
        </div>

        {/* Card 4: Low Stock Alerts */}
        <div className="bg-[#F6F4EE] text-[#0F1E3D] p-4 sm:p-5 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-2">
          <span className="text-[11px] font-bold text-[#3A5BA0] uppercase tracking-wider block">
            Low Stock Items
          </span>
          <div className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading">
            {s.lowStockCount || 0}
          </div>
          <p className="text-[11px] text-[#0F1E3D]/80 font-medium">
            {s.lowStockCount > 0 ? (
              <Link to="/admin/inventory" className="text-[#D9744A] hover:underline font-bold">
                Review stock levels →
              </Link>
            ) : (
              'All stock sufficient'
            )}
          </p>
        </div>

      </div>

      {/* Quick Navigation Tiles - Solid Cream Surfaces */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to="/admin/outlets"
          className="p-4 rounded-card bg-[#F6F4EE] border border-[#8FA6D1]/40 hover:border-[#1F3D7A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>1. Outlet Management</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8FA6D1] group-hover:text-[#14295A] transition-colors" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">Manage kitchen addresses and contact hours</p>
        </Link>

        <Link
          to="/admin/products"
          className="p-4 rounded-card bg-[#F6F4EE] border border-[#8FA6D1]/40 hover:border-[#1F3D7A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>2. Products Catalog</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8FA6D1] group-hover:text-[#14295A] transition-colors" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">Configure pricing, categories, and tags</p>
        </Link>

        <Link
          to="/admin/inventory"
          className="p-4 rounded-card bg-[#F6F4EE] border border-[#8FA6D1]/40 hover:border-[#1F3D7A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>3. Inventory Control</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8FA6D1] group-hover:text-[#14295A] transition-colors" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">Track ingredient levels and stockouts</p>
        </Link>

        <Link
          to="/admin/orders"
          className="p-4 rounded-card bg-[#F6F4EE] border border-[#8FA6D1]/40 hover:border-[#1F3D7A] transition-all shadow-card group"
        >
          <div className="flex items-center justify-between text-[#14295A] font-bold text-xs sm:text-sm font-heading">
            <span>4. Orders Dispatch</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#8FA6D1] group-hover:text-[#14295A] transition-colors" />
          </div>
          <p className="text-[11px] text-[#3A5BA0] mt-1">Monitor real-time incoming kitchen orders</p>
        </Link>
      </div>

      {/* Recent Orders Section - Solid Cream Surface */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] rounded-card border border-[#8FA6D1]/40 shadow-card overflow-hidden">
        
        <div className="p-4 border-b border-[#8FA6D1]/40 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#14295A] font-heading">Recent Customer Orders</h2>
            <p className="text-[11px] text-[#3A5BA0]">Live queue across all active kitchen locations</p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-[#1F3D7A] hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#DCE4F3]/70 text-[#14295A] uppercase tracking-wider font-bold border-b border-[#8FA6D1]/40">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Outlet</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8FA6D1]/20">
              {s.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-[#3A5BA0] font-medium">
                    No recent orders.
                  </td>
                </tr>
              ) : (
                s.recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-[#DCE4F3]/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#14295A]">
                      #{ord.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F1E3D]">{ord.customerName}</div>
                      <div className="text-[11px] text-[#3A5BA0]">{ord.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#14295A] font-heading">{ord.outlet?.name}</div>
                      <div className="text-[10px] text-[#3A5BA0]">{ord.outlet?.city}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-[#0F1E3D]">{ord.orderType}</span>
                      <span className="block text-[10px] text-[#3A5BA0] font-medium">
                        via {ord.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#14295A]">
                      ₹{ord.totalAmount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-semibold ${
                          ord.status === 'Delivered'
                            ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30'
                            : ord.status === 'Preparing'
                            ? 'bg-[#D9744A]/15 text-[#D9744A] border border-[#D9744A]/30'
                            : ord.status === 'Cancelled'
                            ? 'bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30'
                            : 'bg-[#DCE4F3] text-[#14295A] border border-[#8FA6D1]'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                        className="bg-white border border-[#8FA6D1] text-[#0F1E3D] font-medium text-xs rounded-lg px-2.5 py-1.5 focus:border-[#1F3D7A] focus:outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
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