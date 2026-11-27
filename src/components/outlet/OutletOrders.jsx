import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  Eye,
  RefreshCw,
  X,
  Plus,
  Trash2,
  ArrowRight,
  Clock,
  ClipboardList,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import { FormDrawer, FormField } from '../admin/shared';
import { getWhatsAppUrl } from '../../utils/outletLinks';
import { useOutletPortal } from './OutletLayout';

const ALL_STATUSES = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const NEXT_STATUS_ACTION = {
  Pending: { next: 'Confirmed', label: 'Confirm' },
  Confirmed: { next: 'Preparing', label: 'Start Prep' },
  Preparing: (orderType) =>
    orderType === 'Delivery'
      ? { next: 'Out for Delivery', label: 'Dispatch' }
      : { next: 'Delivered', label: 'Mark Ready / Done' },
  'Out for Delivery': { next: 'Delivered', label: 'Delivered' },
};

const getNextAction = (ord) => {
  const entry = NEXT_STATUS_ACTION[ord.status];
  if (!entry) return null;
  return typeof entry === 'function' ? entry(ord.orderType) : entry;
};

const statusSelectStyle = (status) => {
  if (status === 'Delivered') return 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/35';
  if (status === 'Preparing') return 'bg-[#D9744A]/15 text-[#D9744A] border-[#D9744A]/35';
  if (status === 'Cancelled') return 'bg-[#B5443A]/15 text-[#B5443A] border-[#B5443A]/35';
  if (status === 'Pending') return 'bg-[#C9A24A]/20 text-[#9C7A2E] border-[#C9A24A]/50';
  return 'bg-[#DCE4F3] text-[#14295A] border-[#8FA6D1]';
};

const createEmptyWalkInForm = () => ({
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  orderType: 'Takeaway',
  channel: 'Call',
  deliveryFee: 0,
  initialStatus: 'Confirmed',
  specialInstructions: '',
  items: [],
});

export default function OutletOrders() {
  const { toast } = useToast();
  const { activeOutlet, outletId, outletParams, refreshOutletContext } = useOutletPortal();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [selectedOrderType, setSelectedOrderType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [detailOrder, setDetailOrder] = useState(null);

  // Walk-in / Phone order entry drawer state
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [orderForm, setOrderForm] = useState(createEmptyWalkInForm());
  const [fieldErrors, setFieldErrors] = useState({});
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [pickerProductId, setPickerProductId] = useState('');
  const [pickerQty, setPickerQty] = useState(1);
  const [pickerSweetness, setPickerSweetness] = useState('70%');
  const [pickerIce, setPickerIce] = useState('Less Ice');

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (!outletId) return;
      try {
        if (!silent) setLoading(true);
        const res = await api.getOutletOrders({
          ...outletParams,
          status: selectedStatus,
          channel: selectedChannel,
          orderType: selectedOrderType,
          search: searchTerm,
        });
        if (res.success) {
          setOrders(res.data || []);
        }
      } catch (err) {
        if (!silent) toast.error(err.message || 'Failed to load orders.');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [outletId, selectedStatus, selectedChannel, selectedOrderType, searchTerm]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!autoRefresh || !outletId) return undefined;
    const timer = setInterval(() => {
      fetchOrders(true);
    }, 20000);
    return () => clearInterval(timer);
  }, [autoRefresh, outletId, fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.updateOutletOrderStatus(orderId, newStatus, outletParams);
      if (res.success) {
        toast.success(res.message || `Status updated to ${newStatus}.`);
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? res.data || { ...o, status: newStatus } : o))
        );
        if (detailOrder?._id === orderId) {
          setDetailOrder((prev) => ({ ...prev, status: newStatus }));
        }
        refreshOutletContext();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const openWalkInDrawer = async () => {
    const empty = createEmptyWalkInForm();
    setOrderForm(empty);
    setFieldErrors({});
    setPickerQty(1);
    setPickerSweetness('70%');
    setPickerIce('Less Ice');
    setCreateDrawerOpen(true);

    try {
      const res = await api.getOutletMenu(outletParams);
      if (res.success && Array.isArray(res.data)) {
        const orderable = res.data.filter((item) => item.effectiveAvailable);
        setMenuItems(orderable);
        if (orderable.length > 0) {
          setPickerProductId(orderable[0]._id);
        }
      }
    } catch (err) {
      toast.error(err.message || 'Could not load branch menu items.');
    }
  };

  const handleAddLineItem = () => {
    const prod = menuItems.find((p) => p._id === pickerProductId);
    if (!prod) return;
    const qty = Math.max(1, parseInt(pickerQty, 10) || 1);

    setFieldErrors((prev) => ({ ...prev, items: undefined }));
    setOrderForm((prev) => {
      const existingIdx = prev.items.findIndex(
        (i) =>
          i.productId === prod._id &&
          i.sweetness === pickerSweetness &&
          i.ice === pickerIce
      );
      if (existingIdx >= 0) {
        const updated = [...prev.items];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + qty,
        };
        return { ...prev, items: updated };
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            lineKey: `${prod._id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: prod._id,
            name: prod.name,
            price: prod.price,
            quantity: qty,
            sweetness: pickerSweetness,
            ice: pickerIce,
          },
        ],
      };
    });
    setPickerQty(1);
  };

  const removeLineItem = (lineKey) => {
    setOrderForm((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.lineKey !== lineKey),
    }));
  };

  const walkInSubtotal = useMemo(
    () => orderForm.items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0),
    [orderForm.items]
  );

  const walkInTotal = walkInSubtotal;

  const handleCreateWalkInOrder = async () => {
    const errs = {};
    if (!orderForm.customerName.trim() || orderForm.customerName.trim().length < 2) {
      errs.customerName = 'Customer name must be at least 2 characters.';
    }
    if (!orderForm.customerPhone.trim() || orderForm.customerPhone.trim().length < 7) {
      errs.customerPhone = 'Enter a valid phone number.';
    }
    if (orderForm.items.length === 0) {
      errs.items = 'Add at least one menu item to create this order.';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      setCreatingOrder(true);
      const payload = {
        customerName: orderForm.customerName.trim(),
        customerPhone: orderForm.customerPhone.trim(),
        customerAddress: orderForm.customerAddress.trim(),
        orderType: orderForm.orderType,
        channel: orderForm.channel,
        deliveryFee: 0,
        specialInstructions: orderForm.specialInstructions.trim(),
        initialStatus: orderForm.initialStatus,
        items: orderForm.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          sweetness: i.sweetness,
          ice: i.ice,
        })),
      };

      const res = await api.createOutletOrder(payload, outletParams);
      if (res.success) {
        toast.success(res.message || 'Order created.');
        setCreateDrawerOpen(false);
        await Promise.all([fetchOrders(), refreshOutletContext()]);
      }
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      toast.error(err.message || 'Could not log order.');
    } finally {
      setCreatingOrder(false);
    }
  };

  const isDirty = Boolean(
    createDrawerOpen &&
      (orderForm.customerName ||
        orderForm.customerPhone ||
        orderForm.customerAddress ||
        orderForm.items.length > 0)
  );

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-16 sm:pb-0">
      {/* Header */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Live Order Dispatch
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Queue for <strong className="text-[#14295A]">{activeOutlet?.name}</strong> — confirm
            incoming WhatsApp/Web orders or log phone &amp; walk-in orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`px-3 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              autoRefresh
                ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/40'
                : 'bg-[#F3EADB] text-[#3A5BA0] border-[#E2D3B8]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{autoRefresh ? 'Auto-Sync On' : 'Auto-Sync Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => fetchOrders()}
            className="px-3 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#FBF7EF] text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={openWalkInDrawer}
            className="px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Log Phone / Walk-In</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...ALL_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                selectedStatus === st
                  ? 'bg-[#C9A24A] text-[#14295A] border-[#9C7A2E]'
                  : 'bg-[#F3EADB] text-[#3A5BA0] border-[#E2D3B8] hover:text-[#14295A]'
              }`}
            >
              {st === 'all' ? 'All Statuses' : st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#3A5BA0] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search order #, customer, phone..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by channel"
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
          >
            <option value="all">All Channels</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Call">Phone / Walk-In</option>
            <option value="Online">Online Web</option>
          </select>

          <select
            aria-label="Filter by order type"
            value={selectedOrderType}
            onChange={(e) => setSelectedOrderType(e.target.value)}
            className="h-9 px-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
          >
            <option value="all">All Modes (Takeaway / Dine-In)</option>
            <option value="Takeaway">Takeaway</option>
            <option value="Dine-In">Dine-In</option>
          </select>
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-[#DCE4F3] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1" />
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 bg-[#FBF7EF] text-[#3A5BA0] rounded-card border border-[#E2D3B8] p-4 text-xs">
            <ClipboardList className="w-7 h-7 mx-auto text-[#9C7A2E]/70 mb-1" />
            No orders match your filters.
          </div>
        ) : (
          orders.map((ord) => {
            const nextAction = getNextAction(ord);
            return (
              <div
                key={ord._id}
                className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-xs text-[#14295A]">
                      #{ord.orderNumber}
                    </span>
                    <div className="font-bold text-sm text-[#14295A] font-heading">
                      {ord.customerName}
                    </div>
                    <div className="text-[11px] text-[#3A5BA0]">{ord.customerPhone}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#14295A]">₹{ord.totalAmount}</div>
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-[#F3EADB] border border-[#E2D3B8]">
                      {ord.orderType} • {ord.channel}
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-[#E2D3B8] p-2.5 text-xs space-y-1">
                  {ord.items?.map((item, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-bold shrink-0">₹{item.subtotal}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E2D3B8]">
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Status for ${ord.orderNumber}`}
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      className={`font-bold text-[11px] rounded-lg px-2 py-1.5 border focus:outline-none ${statusSelectStyle(
                        ord.status
                      )}`}
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {nextAction && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(ord._id, nextAction.next)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-[11px]"
                      >
                        {nextAction.label}
                      </button>
                    )}
                  </div>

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
                      onClick={() => setDetailOrder(ord)}
                      className="p-1.5 rounded-lg bg-white border border-[#E2D3B8] text-[#1F3D7A]"
                      title="Order details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Orders Table */}
      <div className="hidden md:block bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#3A5BA0] gap-2">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="text-xs font-semibold">Loading branch orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-[#3A5BA0] text-xs space-y-2">
            <ClipboardList className="w-8 h-8 mx-auto text-[#9C7A2E]/70" />
            <p className="font-bold text-sm text-[#14295A] font-heading">No orders found</p>
            <p>Adjust your filters or log a walk-in/phone order above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3EADB] text-[#14295A] font-bold border-b border-[#E2D3B8]">
                <tr>
                  <th className="px-5 py-3.5">Order ID &amp; Time</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Mode &amp; Channel</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status &amp; Quick Step</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D3B8]/60">
                {orders.map((ord) => {
                  const nextAction = getNextAction(ord);
                  const waUrl = getWhatsAppUrl(
                    ord.customerPhone,
                    `Hi ${ord.customerName}, update on your Dream Bubbles order #${ord.orderNumber}: Status is now ${ord.status}.`
                  );

                  return (
                    <tr key={ord._id} className="hover:bg-[#F3EADB]/50 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-mono font-bold text-[#14295A] text-sm">
                          #{ord.orderNumber}
                        </div>
                        <div className="text-[10px] text-[#3A5BA0]">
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

                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#14295A]">{ord.customerName}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <a
                            href={`tel:${ord.customerPhone}`}
                            className="text-[11px] text-[#3F7D5C] hover:underline font-semibold inline-flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{ord.customerPhone}</span>
                          </a>
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#3F7D5C] hover:opacity-80"
                              title="Message on WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] bg-[#DCE4F3] text-[#14295A] px-2 py-0.5 rounded font-bold border border-[#8FA6D1]">
                            {ord.orderType}
                          </span>
                          <span className="text-[10px] bg-[#3F7D5C]/15 text-[#3F7D5C] px-2 py-0.5 rounded font-bold border border-[#3F7D5C]/30">
                            {ord.channel}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 max-w-xs">
                        <div className="space-y-0.5">
                          {ord.items?.slice(0, 2).map((item, i) => (
                            <div key={i} className="text-[11px] text-[#14295A] truncate">
                              <strong>{item.quantity}x</strong> {item.name}
                            </div>
                          ))}
                          {ord.items?.length > 2 && (
                            <div className="text-[10px] text-[#9C7A2E] font-bold">
                              +{ord.items.length - 2} more
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-[#14295A] text-sm font-heading">
                        ₹{ord.totalAmount}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${ord.orderNumber}`}
                            value={ord.status}
                            onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                            className={`font-bold text-xs rounded-lg px-2.5 py-1.5 border focus:outline-none ${statusSelectStyle(
                              ord.status
                            )}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          {nextAction && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(ord._id, nextAction.next)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shadow-xs"
                            >
                              <span>{nextAction.label}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailOrder(ord)}
                          className="p-1.5 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] border border-[#E2D3B8]"
                          title="View order details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14295A]/75 backdrop-blur-xs">
          <div className="bg-[#FBF7EF] text-[#14295A] rounded-card max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-[#E2D3B8] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 border-[#E2D3B8]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14295A] bg-[#F3EADB] border border-[#E2D3B8] px-2 py-0.5 rounded">
                  {detailOrder.channel} • {detailOrder.orderType}
                </span>
                <h3 className="text-lg font-bold text-[#14295A] mt-1 font-heading">
                  Order #{detailOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="p-1.5 rounded-lg text-[#3A5BA0] hover:text-[#14295A] hover:bg-[#F3EADB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-lg border border-[#E2D3B8]">
              <div>
                <span className="font-bold text-[#3A5BA0] uppercase text-[10px]">Customer</span>
                <div className="font-bold text-[#14295A] mt-0.5">{detailOrder.customerName}</div>
                <a
                  href={`tel:${detailOrder.customerPhone}`}
                  className="text-[#3F7D5C] font-semibold hover:underline inline-flex items-center gap-1 mt-0.5"
                >
                  <Phone className="w-3 h-3" />
                  <span>{detailOrder.customerPhone}</span>
                </a>
              </div>
              <div>
                <span className="font-bold text-[#3A5BA0] uppercase text-[10px]">Placed At</span>
                <div className="font-semibold text-[#14295A] mt-0.5">
                  {new Date(detailOrder.createdAt).toLocaleString()}
                </div>
              </div>

              {detailOrder.customerAddress && (
                <div className="col-span-2 pt-2 border-t border-[#E2D3B8]">
                  <span className="font-bold text-[#3A5BA0] uppercase text-[10px] block">
                    Delivery Address
                  </span>
                  <p className="text-[#14295A] mt-0.5">{detailOrder.customerAddress}</p>
                </div>
              )}

              {detailOrder.specialInstructions && (
                <div className="col-span-2 pt-2 border-t border-[#E2D3B8]">
                  <span className="font-bold text-[#3A5BA0] uppercase text-[10px] block">
                    Special Instructions
                  </span>
                  <p className="text-[#D9744A] font-medium bg-[#D9744A]/10 p-2 rounded-lg border border-[#D9744A]/30 mt-1">
                    &ldquo;{detailOrder.specialInstructions}&rdquo;
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-[#14295A] uppercase text-[10px]">Order Items</span>
              <div className="divide-y divide-[#E2D3B8] border border-[#E2D3B8] rounded-lg bg-white overflow-hidden">
                {detailOrder.items?.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-[#14295A]">
                        {item.quantity}x {item.name}
                      </div>
                      <div className="text-[10px] text-[#3A5BA0]">
                        Sweetness: {item.sweetness || '100%'} • Ice: {item.ice || 'Regular Ice'}
                      </div>
                    </div>
                    <span className="font-bold text-[#14295A]">₹{item.subtotal}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E2D3B8]">
              <div>
                <span className="text-[10px] text-[#3A5BA0] font-bold uppercase">Total</span>
                <div className="text-xl font-bold text-[#14295A] font-heading">
                  ₹{detailOrder.totalAmount}
                </div>
              </div>

              <select
                value={detailOrder.status}
                onChange={(e) => handleStatusChange(detailOrder._id, e.target.value)}
                className="bg-white border border-[#E2D3B8] font-bold text-xs rounded-lg px-3 py-2 text-[#14295A]"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Walk-In / Phone Order Entry Drawer */}
      <FormDrawer
        open={createDrawerOpen}
        onClose={() => setCreateDrawerOpen(false)}
        onSubmit={handleCreateWalkInOrder}
        title="Log Phone / Walk-In Order"
        subtitle={`Creates an order directly in ${activeOutlet?.name || 'this branch'} and updates inventory.`}
        submitLabel={`Create Order (₹${walkInTotal})`}
        saving={creatingOrder}
        isDirty={isDirty}
        maxWidthClass="md:max-w-xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Order channel" htmlFor="walkin-channel">
            <select
              id="walkin-channel"
              value={orderForm.channel}
              onChange={(e) => setOrderForm((prev) => ({ ...prev, channel: e.target.value }))}
              className="w-full h-11 px-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A]"
            >
              <option value="Call">Phone Call / Counter</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Online">Online</option>
            </select>
          </FormField>

          <FormField label="Order mode" htmlFor="walkin-type">
            <select
              id="walkin-type"
              value={orderForm.orderType}
              onChange={(e) => setOrderForm((prev) => ({ ...prev, orderType: e.target.value }))}
              className="w-full h-11 px-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A]"
            >
              <option value="Takeaway">Takeaway</option>
              <option value="Dine-In">Dine-In</option>
            </select>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Customer name" htmlFor="walkin-name" required error={fieldErrors.customerName}>
            <input
              id="walkin-name"
              type="text"
              value={orderForm.customerName}
              onChange={(e) => {
                setFieldErrors((p) => ({ ...p, customerName: undefined }));
                setOrderForm((p) => ({ ...p, customerName: e.target.value }));
              }}
              placeholder="e.g. Rohan Sen"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A]"
            />
          </FormField>

          <FormField label="Customer phone" htmlFor="walkin-phone" required error={fieldErrors.customerPhone}>
            <input
              id="walkin-phone"
              type="tel"
              value={orderForm.customerPhone}
              onChange={(e) => {
                setFieldErrors((p) => ({ ...p, customerPhone: undefined }));
                setOrderForm((p) => ({ ...p, customerPhone: e.target.value }));
              }}
              placeholder="+91 98201 23456"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A]"
            />
          </FormField>
        </div>

        {orderForm.orderType === 'Dine-In' && (
          <FormField label="Table / Counter No." htmlFor="walkin-table">
            <input
              id="walkin-table"
              type="text"
              value={orderForm.customerAddress}
              onChange={(e) => setOrderForm((p) => ({ ...p, customerAddress: e.target.value }))}
              placeholder="e.g. Table 4 / Counter A"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A]"
            />
          </FormField>
        )}

        {/* Item Picker */}
        <div className="p-3.5 rounded-xl bg-[#F3EADB] border border-[#E2D3B8] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#14295A]">Add Menu Items</span>
            <span className="text-[11px] text-[#3A5BA0]">{menuItems.length} in-stock items</span>
          </div>

          {menuItems.length === 0 ? (
            <p className="text-xs text-[#B5443A]">
              No in-stock items available at this branch right now.
            </p>
          ) : (
            <div className="space-y-2.5">
              <select
                aria-label="Select menu item"
                value={pickerProductId}
                onChange={(e) => setPickerProductId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-white border border-[#E2D3B8] text-xs font-semibold text-[#14295A]"
              >
                {menuItems.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} — ₹{m.price} ({m.outletStock?.stockQuantity ?? 50} left)
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-3 gap-2">
                <select
                  aria-label="Sweetness"
                  value={pickerSweetness}
                  onChange={(e) => setPickerSweetness(e.target.value)}
                  className="h-9 px-2 rounded-lg bg-white border border-[#E2D3B8] text-xs text-[#14295A]"
                >
                  {['0%', '30%', '50%', '70%', '100%', 'N/A'].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Sweet: {lvl}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Ice"
                  value={pickerIce}
                  onChange={(e) => setPickerIce(e.target.value)}
                  className="h-9 px-2 rounded-lg bg-white border border-[#E2D3B8] text-xs text-[#14295A]"
                >
                  {['No Ice', 'Less Ice', 'Regular Ice', 'N/A'].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5">
                  <input
                    aria-label="Quantity"
                    type="number"
                    min="1"
                    max="99"
                    value={pickerQty}
                    onChange={(e) => setPickerQty(e.target.value)}
                    className="w-14 h-9 px-2 text-center rounded-lg bg-white border border-[#E2D3B8] text-xs font-bold text-[#14295A]"
                  />
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="flex-1 h-9 rounded-lg bg-[#14295A] hover:bg-[#1F3D7A] text-[#FBF7EF] text-xs font-bold"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {fieldErrors.items && (
            <p role="alert" className="text-[11px] font-semibold text-[#B5443A]">
              {fieldErrors.items}
            </p>
          )}

          {orderForm.items.length > 0 && (
            <div className="divide-y divide-[#E2D3B8] bg-white rounded-lg border border-[#E2D3B8]">
              {orderForm.items.map((item) => (
                <div key={item.lineKey} className="p-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#14295A] truncate">
                      {item.quantity}x {item.name}
                    </div>
                    <div className="text-[10px] text-[#3A5BA0]">
                      {item.sweetness} • {item.ice}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-[#14295A]">₹{item.price * item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => removeLineItem(item.lineKey)}
                      className="p-1 text-[#B5443A] hover:bg-[#B5443A]/10 rounded"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Initial kitchen status" htmlFor="walkin-status">
            <select
              id="walkin-status"
              value={orderForm.initialStatus}
              onChange={(e) => setOrderForm((p) => ({ ...p, initialStatus: e.target.value }))}
              className="w-full h-11 px-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A]"
            >
              <option value="Confirmed">Confirmed</option>
              <option value="Preparing">Preparing</option>
              <option value="Pending">Pending</option>
            </select>
          </FormField>

          <FormField label="Special instructions" htmlFor="walkin-notes">
            <input
              id="walkin-notes"
              type="text"
              value={orderForm.specialInstructions}
              onChange={(e) => setOrderForm((p) => ({ ...p, specialInstructions: e.target.value }))}
              placeholder="e.g. Extra boba, less ice"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A]"
            />
          </FormField>
        </div>
      </FormDrawer>
    </div>
  );
}
