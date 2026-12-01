import React, { useState } from 'react';
import {
  X,
  Trash2,
  Phone,
  MessageCircle,
  Utensils,
  Store,
  ShoppingBag,
  MapPin,
  Plus,
  Minus,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOutlet } from '../../context/OutletContext';
import api from '../../api/apiClient';
import SafeImage from '../common/SafeImage';
import { hasOutletLocation, getGoogleMapsSearchUrl } from '../../utils/outletLinks';

export default function CartDrawer({ onOrderSuccess }) {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    setLastPlacedOrder,
  } = useCart();

  const { selectedOutlet } = useOutlet();

  const [orderType, setOrderType] = useState('Takeaway');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isCartOpen) return null;

  const finalTotal = cartSubtotal;

  const handleWhatsAppOrder = async () => {
    if (!selectedOutlet) {
      setErrorMsg('Please select a kitchen outlet first.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Please enter your name and phone number.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');

      const combinedNotes = [
        orderType === 'Dine-In' && tableNumber.trim() ? `Table/Seat: ${tableNumber.trim()}` : null,
        specialInstructions.trim() ? specialInstructions.trim() : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const orderPayload = {
        outletId: selectedOutlet._id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: orderType === 'Dine-In' && tableNumber.trim() ? `Table ${tableNumber.trim()}` : '',
        orderType,
        deliveryFee: 0,
        specialInstructions: combinedNotes,
        channel: 'WhatsApp',
        items: cartItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          sweetness: item.sweetness,
          ice: item.ice,
        })),
      };

      const res = await api.createOrder(orderPayload);
      if (res.success) {
        setLastPlacedOrder(res.data);
        clearCart();
        setIsCartOpen(false);

        if (res.whatsappUrl) {
          window.open(res.whatsappUrl, '_blank');
        }

        if (onOrderSuccess) {
          onOrderSuccess(res.data, res.whatsappUrl);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Frosted Dark Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/75 backdrop-blur-md transition-opacity"
      />

      {/* Slide-Over Glass Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8">
        <div className="w-screen max-w-md bg-[#171412]/95 backdrop-blur-2xl text-txt-primary shadow-2xl flex flex-col border-l border-white/12 animate-drawer-in">

          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-accent/15 border border-accent/35 flex items-center justify-center text-accent">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white font-heading leading-tight">
                  Your Order
                </h2>
                <span className="text-[11px] text-accent-amber font-semibold">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} selected
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart"
              className="w-9 h-9 rounded-full glass-icon-btn flex items-center justify-center text-txt-secondary hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Cart Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">

            {/* Selected Outlet Banner */}
            {selectedOutlet && (
              <div className="p-3.5 rounded-2xl glass-card text-xs flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-accent-amber block text-[10px] uppercase font-bold tracking-wider">
                    Kitchen Outlet
                  </span>
                  <span className="font-bold text-white font-heading truncate block">
                    {selectedOutlet.name}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {hasOutletLocation(selectedOutlet) && (
                    <a
                      href={getGoogleMapsSearchUrl(selectedOutlet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-txt-secondary hover:text-white flex items-center gap-1 font-semibold"
                    >
                      <MapPin className="w-3.5 h-3.5 text-accent" />
                      <span>Map</span>
                    </a>
                  )}
                  {selectedOutlet.phone && (
                    <a
                      href={`tel:${selectedOutlet.phone}`}
                      className="text-txt-secondary hover:text-white flex items-center gap-1 font-semibold"
                    >
                      <Phone className="w-3.5 h-3.5 text-accent" />
                      <span>Call</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Cart Items List */}
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-2.5">
                <div className="w-14 h-14 mx-auto rounded-full glass-icon-btn flex items-center justify-center text-accent-amber">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <p className="font-bold text-sm text-white font-heading">Your cart is empty</p>
                <p className="text-xs text-txt-muted max-w-xs mx-auto">
                  Tap any drink or snack on the menu to customize and add it here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-3 rounded-2xl glass-card flex items-center justify-between gap-3"
                  >
                    {item.image && (
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#241E1A] border border-white/10 shrink-0">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          iconClassName="w-5 h-5 text-accent-amber/70"
                        />
                      </div>
                    )}

                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="font-bold text-xs sm:text-sm text-white truncate font-heading">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-txt-muted font-medium line-clamp-1">
                        {item.sweetness} • {item.ice}
                      </div>
                      <div className="text-xs font-extrabold text-accent-amber pt-0.5">
                        ₹ {item.price * item.quantity}
                      </div>
                    </div>

                    {/* Circular Quantity Controls */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        className="w-7 h-7 rounded-full glass-icon-btn text-white flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-extrabold text-white w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        className="w-7 h-7 rounded-full glass-icon-btn text-white flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="p-1.5 text-txt-muted hover:text-danger transition-colors ml-0.5"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[11px] text-txt-muted hover:text-white font-semibold underline"
                >
                  Clear all items
                </button>
              </div>
            )}

            {/* Order Fulfillment & Customer Details */}
            {cartItems.length > 0 && (
              <div className="space-y-4 pt-3 border-t border-white/10">

                {/* Order Type Pill Toggle */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">
                      Service Mode
                    </label>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full badge-spicy">
                      No Delivery
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderType('Takeaway')}
                      className={`py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        orderType === 'Takeaway' ? 'pill-opt-active' : 'pill-opt'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Self Takeaway</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('Dine-In')}
                      className={`py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        orderType === 'Dine-In' ? 'pill-opt-active' : 'pill-opt'
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Dine-In</span>
                    </button>
                  </div>
                </div>

                {/* Customer Inputs */}
                <div className="space-y-2.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">
                    Your Details
                  </label>

                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full px-4 py-2.5 rounded-full glass-pill text-xs text-white placeholder-txt-muted focus:outline-none focus:border-accent"
                    required
                  />

                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp Phone Number *"
                    className="w-full px-4 py-2.5 rounded-full glass-pill text-xs text-white placeholder-txt-muted focus:outline-none focus:border-accent"
                    required
                  />

                  {orderType === 'Dine-In' && (
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Table / Counter Number (Optional)"
                      className="w-full px-4 py-2.5 rounded-full glass-pill text-xs text-white placeholder-txt-muted focus:outline-none focus:border-accent"
                    />
                  )}

                  <input
                    type="text"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Special kitchen notes (e.g. extra napkins)"
                    className="w-full px-4 py-2.5 rounded-full glass-pill text-xs text-white placeholder-txt-muted focus:outline-none focus:border-accent"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-2xl bg-danger/15 border border-danger/35 text-xs text-danger font-medium">
                    {errorMsg}
                  </div>
                )}

                {/* Bill Breakdown */}
                <div className="glass-card p-3.5 rounded-2xl space-y-1.5 text-xs">
                  <div className="flex justify-between text-txt-secondary">
                    <span>Items Total ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
                    <span className="font-semibold text-white">₹ {cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-txt-secondary">
                    <span>Service Mode</span>
                    <span className="font-semibold text-white">
                      {orderType === 'Dine-In' ? 'Dine-In' : 'Self Takeaway'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-between font-extrabold text-sm text-white font-heading">
                    <span>Payable Total</span>
                    <span className="text-accent-amber">₹ {finalTotal}</span>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Sticky Frosted Bottom Action Bar */}
          {cartItems.length > 0 && (
            <div className="p-4 border-t border-white/10 bg-[#14110F]/95 space-y-2">
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                disabled={isSubmitting}
                className="w-full py-3.5 px-5 rounded-full btn-flame text-xs sm:text-sm font-bold flex items-center justify-between gap-2 disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 fill-white shrink-0" />
                  <span>{isSubmitting ? 'Placing Order...' : 'Order on WhatsApp'}</span>
                </span>
                <span className="font-extrabold">₹ {finalTotal}</span>
              </button>

              {selectedOutlet?.phone && (
                <a
                  href={`tel:${selectedOutlet.phone}`}
                  className="w-full py-2.5 px-4 rounded-full glass-pill text-txt-secondary hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-accent-amber" />
                  <span>Call Kitchen ({selectedOutlet.phone})</span>
                </a>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
