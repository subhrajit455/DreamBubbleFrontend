import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  Search,
  Filter,
  Phone,
  MessageCircle,
  Clock,
  Eye,
  Trash2,
  RefreshCw,
  X,
  Truck,
  Store,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import api from '../../api/apiClient';

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOutlet, setSelectedOutlet] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [orderRes, outletRes] = await Promise.all([
        api.getOrders({
          outletId: selectedOutlet,
          status: selectedStatus,
          channel: selectedChannel,
          search: searchTerm,
        }),
        api.getOutlets(),
      ]);

      if (orderRes.success) setOrders(orderRes.data);
      if (outletRes.success) setOutlets(outletRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedOutlet, selectedStatus, selectedChannel, searchTerm]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      fetchData();
      if (selectedOrderModal && selectedOrderModal._id === orderId) {
        setSelectedOrderModal((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleDeleteOrder = async (orderId, orderNum) => {
    if (window.confirm(`Delete order #${orderNum}? This cannot be undone.`)) {
      try {
        await api.deleteOrder(orderId);
        fetchData();
        if (selectedOrderModal?._id === orderId) {
          setSelectedOrderModal(null);
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-16 sm:pb-0">
      
      {/* Header - Solid Surface Card */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] p-5 rounded-card border border-[#8FA6D1]/40 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Order Management
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Real-time live queue of incoming orders via WhatsApp, Phone Calls, and Web.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#F6F4EE] text-xs font-semibold transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#DCE4F3]" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Filter Toolbar - Solid Surface Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F6F4EE] text-[#0F1E3D] p-4 rounded-card border border-[#8FA6D1]/40 shadow-card">
        
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#8FA6D1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order #, customer..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] placeholder-[#8FA6D1] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          />
        </div>

        {/* Outlet Filter */}
        <div>
          <select
            value={selectedOutlet}
            onChange={(e) => setSelectedOutlet(e.target.value)}
            className="w-full bg-white border border-[#8FA6D1] font-semibold text-xs rounded-lg px-3 py-2 text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          >
            <option value="all">All Kitchen Outlets</option>
            {outlets.map((o) => (
              <option key={o._id} value={o._id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-white border border-[#8FA6D1] font-semibold text-xs rounded-lg px-3 py-2 text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          >
            <option value="all">All Order Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Channel Filter */}
        <div>
          <select
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="w-full bg-white border border-[#8FA6D1] font-semibold text-xs rounded-lg px-3 py-2 text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          >
            <option value="all">All Channels (WhatsApp, Call, Web)</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Call">Phone Call</option>
            <option value="Online">Online Web</option>
          </select>
        </div>

      </div>

      {/* Mobile Orders Cards View */}
      <div className="block sm:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-[#DCE4F3] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#DCE4F3] mb-1" />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8 text-[#3A5BA0] bg-[#F6F4EE] rounded-card border border-[#8FA6D1]/40 p-4 text-xs font-heading">
            No orders found matching filters.
          </div>
        ) : (
          orders.map((ord) => (
            <div
              key={ord._id}
              className="bg-[#F6F4EE] text-[#0F1E3D] p-4 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono font-bold text-[#14295A] text-xs">#{ord.orderNumber}</span>
                  <div className="font-bold text-xs text-[#0F1E3D] mt-0.5">{ord.customerName}</div>
                  <div className="text-[10px] text-[#3A5BA0] font-heading">{ord.outlet?.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm text-[#14295A] font-heading">₹{ord.totalAmount}</div>
                  <span className="text-[9px] bg-[#DCE4F3] text-[#14295A] px-1.5 py-0.5 rounded font-bold border border-[#8FA6D1]">
                    {ord.orderType} • {ord.channel}
                  </span>
                </div>
              </div>

              {/* Items summary */}
              <div className="text-[11px] text-[#0F1E3D] bg-white p-2.5 rounded-lg border border-[#8FA6D1]/30 space-y-1">
                {ord.items?.map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-bold text-[#14295A]">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>

              {/* Status & Actions */}
              <div className="flex items-center justify-between pt-1 border-t border-[#8FA6D1]/30">
                <select
                  value={ord.status}
                  onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                  className={`font-bold text-[11px] rounded-lg px-2 py-1 border focus:outline-none ${
                    ord.status === 'Delivered'
                      ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/30'
                      : ord.status === 'Preparing'
                      ? 'bg-[#D9744A]/15 text-[#D9744A] border-[#D9744A]/30'
                      : ord.status === 'Cancelled'
                      ? 'bg-[#B5443A]/15 text-[#B5443A] border-[#B5443A]/30'
                      : 'bg-[#DCE4F3] text-[#14295A] border border-[#8FA6D1]'
                  }`}
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${ord.customerPhone}`}
                    className="p-1.5 rounded-lg bg-[#3F7D5C]/15 text-[#3F7D5C]"
                    title="Call customer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedOrderModal(ord)}
                    className="p-1.5 rounded-lg bg-white border border-[#8FA6D1] text-[#1F3D7A] hover:bg-[#DCE4F3]"
                    title="View details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteOrder(ord._id, ord.orderNumber)}
                    className="p-1.5 rounded-lg bg-[#B5443A]/10 text-[#B5443A] hover:bg-[#B5443A]/20"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Orders Table */}
      <div className="hidden sm:block bg-[#F6F4EE] text-[#0F1E3D] rounded-card border border-[#8FA6D1]/40 shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#DCE4F3] gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#DCE4F3]" />
            <span className="text-xs font-semibold">Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-[#3A5BA0] text-xs font-heading">
            No orders found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#DCE4F3]/70 text-[#14295A] uppercase tracking-wider font-bold border-b border-[#8FA6D1]/40">
                <tr>
                  <th className="px-6 py-4">Order ID & Date</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Outlet Kitchen</th>
                  <th className="px-6 py-4">Items Ordered</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Order Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8FA6D1]/20">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-[#DCE4F3]/30 transition-colors">
                    
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-[#14295A] text-sm">#{ord.orderNumber}</div>
                      <div className="text-[10px] text-[#3A5BA0] font-medium">
                        {new Date(ord.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        •{' '}
                        {new Date(ord.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-bold text-[#0F1E3D]">{ord.customerName}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <a
                          href={`tel:${ord.customerPhone}`}
                          className="text-[11px] text-[#3F7D5C] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{ord.customerPhone}</span>
                        </a>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-bold text-[#14295A] font-heading">{ord.outlet?.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] bg-[#DCE4F3] text-[#14295A] px-2 py-0.5 rounded font-bold border border-[#8FA6D1]">
                          {ord.orderType}
                        </span>
                        <span className="text-[10px] bg-[#3F7D5C]/15 text-[#3F7D5C] px-2 py-0.5 rounded font-bold border border-[#3F7D5C]/30">
                          via {ord.channel}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 max-w-xs">
                      <div className="space-y-1">
                        {ord.items?.slice(0, 2).map((item, i) => (
                          <div key={i} className="text-[11px] text-[#0F1E3D] truncate">
                            <span className="font-bold text-[#14295A]">{item.quantity}x</span> {item.name}
                          </div>
                        ))}
                        {ord.items?.length > 2 && (
                          <div className="text-[10px] text-[#1F3D7A] font-bold">
                            +{ord.items.length - 2} more items...
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 font-bold text-[#14295A] text-sm font-heading">
                      ₹{ord.totalAmount}
                    </td>

                    <td className="px-6 py-4">
                      <select
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                        className={`font-bold text-xs rounded-lg px-2.5 py-1.5 border focus:outline-none transition-colors ${
                          ord.status === 'Delivered'
                            ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/30'
                            : ord.status === 'Preparing'
                            ? 'bg-[#D9744A]/15 text-[#D9744A] border-[#D9744A]/30'
                            : ord.status === 'Cancelled'
                            ? 'bg-[#B5443A]/15 text-[#B5443A] border-[#B5443A]/30'
                            : 'bg-[#DCE4F3] text-[#14295A] border border-[#8FA6D1]'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedOrderModal(ord)}
                          className="p-1.5 rounded-lg text-[#1F3D7A] hover:bg-[#DCE4F3] transition-colors"
                          title="View Order Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(ord._id, ord.orderNumber)}
                          className="p-1.5 rounded-lg text-[#B5443A] hover:bg-[#B5443A]/10 transition-colors"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal - Solid Surface Card */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14295A]/70 backdrop-blur-xs">
          <div className="bg-[#F6F4EE] text-[#0F1E3D] rounded-card max-w-lg w-full p-5 sm:p-6 shadow-card border border-[#8FA6D1]/40 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b pb-3 border-[#8FA6D1]/30">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14295A] bg-[#DCE4F3] border border-[#8FA6D1] px-2 py-0.5 rounded">
                  {selectedOrderModal.channel} Order
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#14295A] mt-0.5 font-heading">
                  Order #{selectedOrderModal.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderModal(null)}
                className="p-1.5 rounded-lg text-[#8FA6D1] hover:text-[#14295A] hover:bg-[#DCE4F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Outlet Details */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-lg border border-[#8FA6D1]/30">
              <div className="space-y-1">
                <span className="font-bold text-[#3A5BA0] uppercase tracking-wider text-[10px]">
                  Customer
                </span>
                <div className="font-bold text-[#0F1E3D]">
                  {selectedOrderModal.customerName}
                </div>
                <a
                  href={`tel:${selectedOrderModal.customerPhone}`}
                  className="text-[#3F7D5C] font-semibold hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  <span>{selectedOrderModal.customerPhone}</span>
                </a>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-[#3A5BA0] uppercase tracking-wider text-[10px]">
                  Outlet Kitchen
                </span>
                <div className="font-bold text-[#14295A] font-heading">
                  {selectedOrderModal.outlet?.name}
                </div>
                <div className="text-[#3A5BA0] text-[11px]">
                  {selectedOrderModal.outlet?.city}
                </div>
              </div>

              {selectedOrderModal.customerAddress && (
                <div className="col-span-2 pt-2 border-t border-[#8FA6D1]/30">
                  <span className="font-bold text-[#3A5BA0] uppercase tracking-wider text-[10px] block">
                    Delivery Address:
                  </span>
                  <p className="text-[#0F1E3D] text-[11px] leading-relaxed">
                    {selectedOrderModal.customerAddress}
                  </p>
                </div>
              )}

              {selectedOrderModal.specialInstructions && (
                <div className="col-span-2 pt-2 border-t border-[#8FA6D1]/30">
                  <span className="font-bold text-[#3A5BA0] uppercase tracking-wider text-[10px] block">
                    Customer Instructions:
                  </span>
                  <p className="text-[#D9744A] text-[11px] font-medium bg-[#D9744A]/10 p-2 rounded-lg border border-[#D9744A]/30">
                    "{selectedOrderModal.specialInstructions}"
                  </p>
                </div>
              )}
            </div>

            {/* Items List */}
            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-[#14295A] uppercase tracking-wider text-[10px]">
                Ordered Drinks & Bites
              </span>
              <div className="divide-y divide-[#8FA6D1]/20 border border-[#8FA6D1]/30 rounded-lg overflow-hidden bg-white">
                {selectedOrderModal.items?.map((item, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-[#0F1E3D]">
                        {item.quantity}x {item.name}
                      </div>
                      <div className="text-[10px] text-[#3A5BA0]">
                        Sweetness: {item.sweetness || '100%'} • Ice: {item.ice || 'Regular'}
                      </div>
                    </div>
                    <span className="font-bold text-[#14295A]">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total and Status change */}
            <div className="flex items-center justify-between pt-2 border-t border-[#8FA6D1]/30">
              <div>
                <span className="text-[10px] text-[#3A5BA0] font-bold uppercase">
                  Total Bill
                </span>
                <div className="text-xl font-bold text-[#14295A] font-heading">
                  ₹{selectedOrderModal.totalAmount}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedOrderModal.status}
                  onChange={(e) => handleStatusChange(selectedOrderModal._id, e.target.value)}
                  className="bg-white border border-[#8FA6D1] font-semibold text-xs rounded-lg px-3 py-1.5 text-[#0F1E3D] focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
