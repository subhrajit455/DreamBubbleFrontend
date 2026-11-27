import React from 'react';
import { Check, MessageCircle, Phone, X, ArrowRight } from 'lucide-react';

export default function OrderSuccessModal({ order, whatsappUrl, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14295A]/70 backdrop-blur-xs">
      <div className="bg-[#FBF7EF] text-[#14295A] rounded-card max-w-md w-full p-5 sm:p-6 shadow-card border border-[#E2D3B8] space-y-4 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#8FA6D1] hover:text-[#14295A] hover:bg-[#F3EADB] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="text-center space-y-1 pt-1">
          <div className="w-10 h-10 rounded-full bg-[#3F7D5C]/15 text-[#3F7D5C] mx-auto flex items-center justify-center">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[#14295A] font-heading">
            Order #{order.orderNumber} Confirmed
          </h3>
          <p className="text-xs text-[#3A5BA0]">
            Thank you, {order.customerName}. Your receipt has been generated.
          </p>
        </div>

        {/* Order Details Box */}
        <div className="bg-white rounded-lg p-3.5 border border-[#E2D3B8] space-y-2 text-xs">
          <div className="flex items-center justify-between pb-1.5 border-b border-[#E2D3B8]">
            <span className="text-[#3A5BA0] font-medium">Kitchen</span>
            <span className="font-bold text-[#14295A] font-heading">{order.outlet?.name}</span>
          </div>

          <div className="flex items-center justify-between pb-1.5 border-b border-[#E2D3B8]">
            <span className="text-[#3A5BA0] font-medium">Mode</span>
            <span className="font-semibold text-[#14295A]">{order.orderType}</span>
          </div>

          <div className="space-y-1 pt-1">
            <span className="text-[#3A5BA0] font-medium block text-[10px] uppercase">Items:</span>
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between text-[#14295A]">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold text-[#14295A]">₹{item.subtotal}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E2D3B8] flex justify-between font-bold text-xs sm:text-sm text-[#14295A] font-heading">
            <span>Total</span>
            <span>₹{order.totalAmount}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 rounded-lg bg-[#3F7D5C] hover:bg-[#326449] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Open in WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}

          {order.outlet?.phone && (
            <a
              href={`tel:${order.outlet.phone}`}
              className="w-full py-2 px-4 rounded-lg bg-transparent border border-[#14295A] text-[#14295A] hover:bg-[#F3EADB] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Kitchen: {order.outlet.phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-1.5 rounded-lg text-xs font-semibold text-[#3A5BA0] hover:text-[#14295A] transition-colors"
          >
            Back to Menu
          </button>
        </div>

      </div>
    </div>
  );
}