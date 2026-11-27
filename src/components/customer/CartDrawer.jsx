import React, { useState } from 'react';
import {
  X,
  Trash2,
  Phone,
  MessageCircle,
  Utensils,
  Store,
  ArrowRight,
  ShoppingBag,
  MapPin,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useOutlet } from '../../context/OutletContext';
import api from '../../api/apiClient';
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

  const deliveryFee = 0;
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
      ].filter(Boolean).join(' | ');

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
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-[#14295A]/70 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FBF7EF] text-[#14295A] shadow-2xl flex flex-col border-l border-[#E2D3B8]">
          
          {/* Header - Solid Navy 900 */}
          <div className="p-4 sm:p-5 bg-[#14295A] text-[#FBF7EF] border-b border-[#1F3D7A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#E8CF8F]" />
              <h2 className="text-base font-bold text-[#FBF7EF] font-heading">Your Cart</h2>
              <span className="text-xs bg-[#C9A24A] text-[#14295A] px-2 py-0.5 rounded-md font-bold">
                {cartItems.length} items
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1 rounded-lg text-[#DCE4F3] hover:text-[#FBF7EF] hover:bg-[#1F3D7A] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            
            {/* Selected Outlet banner */}
            {selectedOutlet && (
              <div className="p-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs flex items-center justify-between">
                <div>
                  <span className="text-[#9C7A2E] block text-[10px] uppercase font-bold tracking-wider">
                    Kitchen Outlet
                  </span>
                  <span className="font-bold text-[#14295A] font-heading">{selectedOutlet.name}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {hasOutletLocation(selectedOutlet) && (
                    <a
                      href={getGoogleMapsSearchUrl(selectedOutlet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1F3D7A] hover:text-[#C9A24A] flex items-center gap-1 font-semibold"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Get directions</span>
                    </a>
                  )}
                  {selectedOutlet.phone && (
                    <a
                      href={`tel:${selectedOutlet.phone}`}
                      className="text-[#14295A] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Cart Items List */}
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-2 text-[#3A5BA0]">
                <ShoppingBag className="w-10 h-10 mx-auto text-[#8FA6D1]" />
                <p className="font-bold text-sm text-[#14295A] font-heading">Your cart is empty</p>
                <p className="text-xs text-[#3A5BA0]">
                  Select a beverage or bite from the menu to start.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-3 rounded-lg border border-[#E2D3B8] flex items-start justify-between gap-3 bg-white shadow-xs"
                  >
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="font-bold text-xs sm:text-sm text-[#14295A] truncate font-heading">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#3A5BA0] font-medium">
                        {item.sweetness} • {item.ice}
                      </div>
                      <div className="text-xs font-bold text-[#14295A] pt-0.5">
                        ₹{item.price * item.quantity}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        className="w-6 h-6 rounded border border-[#E2D3B8] text-[#14295A] font-bold flex items-center justify-center hover:bg-[#F3EADB] text-xs transition-colors"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-[#14295A] w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        className="w-6 h-6 rounded border border-[#E2D3B8] text-[#14295A] font-bold flex items-center justify-center hover:bg-[#F3EADB] text-xs transition-colors"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="p-1 text-[#8FA6D1] hover:text-[#B5443A] transition-colors ml-1"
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
                  className="text-[11px] text-[#3A5BA0] hover:text-[#14295A] font-semibold underline"
                >
                  Clear cart
                </button>
              </div>
            )}

            {/* Order Details Form */}
            {cartItems.length > 0 && (
              <div className="space-y-4 pt-3 border-t border-[#E2D3B8]">
                
                {/* Order Type Toggle: Strictly Takeaway and Dine-In */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#14295A]">
                      Order Fulfillment Mode
                    </label>
                    <span className="text-[10px] text-[#9C7A2E] font-semibold bg-[#F3EADB] px-2 py-0.5 rounded border border-[#E2D3B8]">
                      No Delivery
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOrderType('Takeaway')}
                      className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                        orderType === 'Takeaway'
                          ? 'border-[#C9A24A] bg-[#C9A24A] text-[#14295A]'
                          : 'border-[#E2D3B8] bg-white text-[#14295A] hover:bg-[#F3EADB]'
                      }`}
                    >
                      <Store className="w-4 h-4" />
                      <span>Self Takeaway</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('Dine-In')}
                      className={`p-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                        orderType === 'Dine-In'
                          ? 'border-[#C9A24A] bg-[#C9A24A] text-[#14295A]'
                          : 'border-[#E2D3B8] bg-white text-[#14295A] hover:bg-[#F3EADB]'
                      }`}
                    >
                      <Utensils className="w-4 h-4" />
                      <span>Dine-In (At Store)</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-[#3A5BA0] italic">
                    ℹ️ Dream Bubbles operates strictly for Takeaway and Dine-In orders.
                  </p>
                </div>

                {/* Customer Information Inputs */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#14295A]">
                    Customer Information
                  </label>

                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:outline-none focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A]"
                    required
                  />

                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp Phone Number *"
                    className="w-full px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:outline-none focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A]"
                    required
                  />

                  {orderType === 'Dine-In' && (
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Table / Counter Number (Optional if ordering in-store)"
                      className="w-full px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:outline-none focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A]"
                    />
                  )}

                  <input
                    type="text"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Special kitchen notes (e.g. extra straw, less boba)"
                    className="w-full px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:outline-none focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A]"
                  />
                </div>

                {errorMsg && (
                  <div className="p-2.5 rounded-lg bg-[#B5443A]/10 border border-[#B5443A]/30 text-xs text-[#B5443A] font-medium">
                    {errorMsg}
                  </div>
                )}

                {/* Bill Breakdown */}
                <div className="bg-[#F3EADB] p-3 rounded-lg border border-[#E2D3B8] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#3A5BA0]">
                    <span>Items Total ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
                    <span className="font-semibold text-[#14295A]">₹{cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#3A5BA0]">
                    <span>Service Mode</span>
                    <span className="font-semibold text-[#14295A]">
                      {orderType === 'Dine-In' ? 'Dine-In' : 'Self Takeaway'}
                    </span>
                  </div>
                  <div className="pt-1.5 border-t border-[#E2D3B8] flex justify-between font-bold text-sm text-[#14295A] font-heading">
                    <span>Payable Total</span>
                    <span>₹{finalTotal}</span>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Sticky Footer Actions */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#E2D3B8] bg-[#FBF7EF] space-y-2">
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-lg bg-[#3F7D5C] hover:bg-[#326449] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-xs"
              >
                <MessageCircle className="w-4 h-4 fill-white shrink-0" />
                <span>
                  {isSubmitting ? 'Placing Order...' : `Order on WhatsApp • ₹${finalTotal}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {selectedOutlet?.phone && (
                <a
                  href={`tel:${selectedOutlet.phone}`}
                  className="w-full py-2 px-3 rounded-lg bg-transparent border border-[#14295A] text-[#14295A] hover:bg-[#F3EADB] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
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