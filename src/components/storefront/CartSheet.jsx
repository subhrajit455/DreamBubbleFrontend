import React, { useState } from 'react';
import {
  X,
  Trash2,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Store,
  Utensils,
} from 'lucide-react';
import { formatPrice } from '../../data/menu';
import { useOutlet } from '../../context/OutletContext';
import { getWhatsAppUrl } from '../../utils/outletLinks';
import { QuantityStepper } from './GlassPrimitives';

export default function CartSheet({
  isOpen,
  onClose,
  items,
  appliedPromo,
  onUpdateQty,
  onRemoveItem,
  onClearPromo,
  onPlaceOrder,
}) {
  const { selectedOutlet } = useOutlet();
  const [orderType, setOrderType] = useState('Takeaway');
  const [tableNumber, setTableNumber] = useState('');
  const [orderPlacedAnim, setOrderPlacedAnim] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  let discount = 0;
  if (appliedPromo === 'FIRE20') {
    discount = Math.round(subtotal * 0.2);
  } else if (appliedPromo === 'CHILL15') {
    discount = Math.round(subtotal * 0.15);
  } else if (appliedPromo === 'FREEFRIES' && subtotal >= 499) {
    discount = 99;
  }

  const total = Math.max(0, subtotal - discount);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setOrderPlacedAnim(true);
    setTimeout(() => {
      onPlaceOrder({
        items,
        subtotal,
        discount,
        total,
        orderType,
        tableNumber: orderType === 'Dine-In' ? tableNumber.trim() : '',
      });
      setOrderPlacedAnim(false);
    }, 850);
  };

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) return;
    const modeLabel =
      orderType === 'Dine-In'
        ? `Dine-In${tableNumber.trim() ? ` (Table ${tableNumber.trim()})` : ''}`
        : 'Self Takeaway';

    const lines = [
      'Hi Dream Bubbles! I would like to place an order:',
      `Service Mode: ${modeLabel}`,
      ...items.map(
        (i) =>
          `• ${i.quantity}x ${i.name} (${i.size}${i.addOns?.length ? `, +${i.addOns.join(', ')}` : ''}) — ${formatPrice(i.unitPrice * i.quantity)}`
      ),
      appliedPromo ? `Promo: ${appliedPromo} (-${formatPrice(discount)})` : null,
      `Payable Total: ${formatPrice(total)}`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = selectedOutlet?.whatsappNumber
      ? getWhatsAppUrl(selectedOutlet.whatsappNumber, lines)
      : `https://wa.me/?text=${encodeURIComponent(lines)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');
    handleCheckout();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Your Cart"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[420px] db-glass-sheet rounded-t-[28px] sm:rounded-[28px] max-h-[88vh] flex flex-col overflow-hidden animate-scale-in"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FF9A1F]/15 border border-[#FF9A1F]/40 flex items-center justify-center text-[#FF9A1F]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Your Cart</h2>
              <p className="text-[11px] text-white/60">
                {items.reduce((s, i) => s + i.quantity, 0)} items • Dine-In & Takeaway Only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-8 h-8 rounded-full db-glass-btn flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success Overlay */}
        {orderPlacedAnim ? (
          <div className="py-16 px-6 text-center space-y-3 animate-scale-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#22C55E]/20 border border-[#22C55E]/50 flex items-center justify-center text-[#22C55E] shadow-[0_0_24px_rgba(34,197,94,0.35)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-white">Order Placed!</h3>
            <p className="text-xs text-white/65">
              Sending your {orderType} order to the kitchen. Check the Orders tab for live status.
            </p>
          </div>
        ) : (
          <>
            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
              {items.length === 0 ? (
                <div className="py-14 text-center space-y-2">
                  <ShoppingBag className="w-10 h-10 mx-auto text-white/30" />
                  <p className="text-sm font-bold text-white">Your cart is empty</p>
                  <p className="text-xs text-white/55">
                    Tap any chicken dish, fries, or drink to add it.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="db-glass rounded-[18px] p-3 flex items-center gap-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#1A120D]"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h3 className="text-xs font-bold text-white truncate">{item.name}</h3>
                      <p className="text-[11px] text-white/55 truncate">
                        {item.size}
                        {item.addOns?.length > 0 ? ` • +${item.addOns.join(', ')}` : ''}
                      </p>
                      <div className="text-xs font-extrabold text-[#FF9A1F]">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartKey)}
                        aria-label={`Remove ${item.name}`}
                        className="text-white/40 hover:text-[#EF4444] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <QuantityStepper
                        value={item.quantity}
                        min={0}
                        onDecrement={() => onUpdateQty(item.cartKey, item.quantity - 1)}
                        onIncrement={() => onUpdateQty(item.cartKey, item.quantity + 1)}
                      />
                    </div>
                  </div>
                ))
              )}

              {/* Service Mode Selector (Strictly Dine-In & Takeaway — No Delivery) */}
              {items.length > 0 && (
                <div className="db-glass rounded-[18px] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                      Service Mode
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full db-badge-spicy">
                      No Delivery
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderType('Takeaway')}
                      className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        orderType === 'Takeaway'
                          ? 'db-orange-btn text-white'
                          : 'bg-white/[0.06] text-white/75 border border-white/12 hover:text-white'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Self Takeaway</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('Dine-In')}
                      className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        orderType === 'Dine-In'
                          ? 'db-orange-btn text-white'
                          : 'bg-white/[0.06] text-white/75 border border-white/12 hover:text-white'
                      }`}
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Dine-In</span>
                    </button>
                  </div>

                  {orderType === 'Dine-In' && (
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Table / Seat Number (Optional)"
                      aria-label="Table or seat number"
                      className="w-full px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/12 text-xs text-white placeholder-white/45 focus:outline-none focus:border-[#FF9A1F]"
                    />
                  )}
                </div>
              )}

              {/* Totals Summary */}
              {items.length > 0 && (
                <div className="db-glass rounded-[18px] p-3.5 space-y-2 text-xs">
                  {appliedPromo && (
                    <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                      <span className="inline-flex items-center gap-1 text-[#FF9A1F] font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Promo: {appliedPromo}
                      </span>
                      <button
                        type="button"
                        onClick={onClearPromo}
                        className="text-[11px] text-white/50 hover:text-white underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="flex justify-between text-white/70">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Service Mode</span>
                    <span className="font-semibold text-white">
                      {orderType === 'Dine-In' ? 'Dine-In (At Store)' : 'Self Takeaway'}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#22C55E]">
                      <span>Promo Discount</span>
                      <span className="font-semibold">−{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-extrabold text-white">
                    <span>Payable Total</span>
                    <span className="text-[#FF9A1F]">{formatPrice(total)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            {items.length > 0 && (
              <div className="p-4 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full py-3.5 px-5 rounded-full db-orange-btn text-sm font-bold flex items-center justify-between"
                >
                  <span>Place {orderType} Order</span>
                  <span>{formatPrice(total)}</span>
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="w-full py-2.5 px-4 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Order via WhatsApp</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
