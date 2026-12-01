import React from 'react';
import { Check, MessageCircle, Phone, X, ArrowRight } from 'lucide-react';

export default function OrderSuccessModal({ order, whatsappUrl, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-card text-txt-primary rounded-[28px] max-w-md w-full p-5 sm:p-6 space-y-4 relative max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-full glass-icon-btn flex items-center justify-center text-txt-secondary hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="text-center space-y-1.5 pt-1">
          <div className="w-12 h-12 rounded-full bg-success/15 border border-success/40 text-success mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.25)]">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-white font-heading">
            Order #{order.orderNumber} Confirmed
          </h3>
          <p className="text-xs text-txt-secondary">
            Thank you, {order.customerName}. Your kitchen receipt is ready.
          </p>
        </div>

        {/* Order Details Box */}
        <div className="bg-white/[0.04] rounded-2xl p-4 border border-white/10 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-txt-muted font-medium">Kitchen</span>
            <span className="font-bold text-white font-heading">{order.outlet?.name}</span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-txt-muted font-medium">Mode</span>
            <span className="font-semibold text-accent-amber">{order.orderType}</span>
          </div>

          <div className="space-y-1.5 pt-0.5">
            <span className="text-txt-muted font-bold block text-[10px] uppercase tracking-wider">
              Items
            </span>
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between text-txt-primary">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold text-white">₹ {item.subtotal}</span>
              </div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-white/10 flex justify-between font-extrabold text-sm text-white font-heading">
            <span>Total</span>
            <span className="text-accent-amber">₹ {order.totalAmount}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-5 rounded-full btn-flame text-xs sm:text-sm font-bold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Open in WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}

          {order.outlet?.phone && (
            <a
              href={`tel:${order.outlet.phone}`}
              className="w-full py-2.5 px-4 rounded-full glass-pill text-txt-secondary hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-accent-amber" />
              <span>Call Kitchen: {order.outlet.phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-full text-xs font-semibold text-txt-muted hover:text-white transition-colors"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
