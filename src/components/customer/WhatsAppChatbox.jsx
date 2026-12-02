import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Store,
  Utensils,
  Plus,
  Minus,
  Check,
  CheckCheck,
  RotateCcw,
  ShoppingBag,
  ArrowRight,
  Clock,
  MapPin,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useOutlet } from '../../context/OutletContext';
import api from '../../api/apiClient';
import SafeImage from '../common/SafeImage';

const SWEETNESS_OPTIONS = ['0%', '30%', '50%', '70%', '100%'];
const ICE_OPTIONS = ['No Ice', 'Less Ice', 'Regular Ice'];

export default function WhatsAppChatbox({ onOrderSuccess }) {
  const { selectedOutlet: globalOutlet, setSelectedOutlet: setGlobalOutlet } = useOutlet();

  const [isOpen, setIsOpen] = useState(false);
  const [unreadBadge, setUnreadBadge] = useState(true);

  // Conversation state
  const [activeStep, setActiveStep] = useState('outlet'); // 'outlet' | 'mode' | 'category' | 'items' | 'customize' | 'details' | 'confirmed'
  const [outlets, setOutlets] = useState([]);
  const [selectedOutlet, setSelectedOutlet] = useState(null);
  const [orderType, setOrderType] = useState('Takeaway'); // 'Takeaway' | 'Dine-In' (No delivery!)
  const [tableNumber, setTableNumber] = useState('');

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Cart inside chat
  const [chatCart, setChatCart] = useState([]);

  // Active item customization
  const [customizingItem, setCustomizingItem] = useState(null);
  const [sweetness, setSweetness] = useState('100%');
  const [ice, setIce] = useState('Regular Ice');
  const [quantity, setQuantity] = useState(1);

  // Customer info
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');

  // Placed order receipt
  const [placedOrder, setPlacedOrder] = useState(null);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const chatScrollRef = useRef(null);

  // Load initial active outlets
  useEffect(() => {
    let isMounted = true;
    const loadOutlets = async () => {
      try {
        const res = await api.getOutlets({ active: 'true' });
        if (isMounted && res.success && res.data) {
          setOutlets(res.data);
          if (globalOutlet) {
            setSelectedOutlet(globalOutlet);
          } else if (res.data.length > 0) {
            setSelectedOutlet(res.data[0]);
          }
        }
      } catch (err) {
        console.error('WhatsAppChatbox: failed to load outlets', err);
      }
    };
    loadOutlets();
    return () => {
      isMounted = false;
    };
  }, [globalOutlet]);

  // Load categories
  useEffect(() => {
    let isMounted = true;
    const loadCategories = async () => {
      try {
        const res = await api.getCategories();
        if (isMounted && res.success && res.data) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('WhatsAppChatbox: failed to load categories', err);
      }
    };
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Load products when outlet changes
  useEffect(() => {
    if (!selectedOutlet?._id) return;
    let isMounted = true;
    const loadProducts = async () => {
      setLoadingProducts(true);
      try {
        const params = { outletId: selectedOutlet._id };
        if (selectedCategory && selectedCategory !== 'all') {
          params.categoryId = selectedCategory;
        }
        const res = await api.getProducts(params);
        if (isMounted && res.success && res.data) {
          setProducts(res.data);
        }
      } catch (err) {
        console.error('WhatsAppChatbox: failed to load products', err);
      } finally {
        if (isMounted) setLoadingProducts(false);
      }
    };
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [selectedOutlet, selectedCategory]);

  // Scroll to bottom on state change
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeStep, chatCart, customizingItem, products, submissionError, placedOrder]);

  const handleOpenChat = () => {
    setIsOpen(true);
    setUnreadBadge(false);
  };

  const handleReset = () => {
    setActiveStep('outlet');
    setChatCart([]);
    setCustomizingItem(null);
    setPlacedOrder(null);
    setWhatsappUrl('');
    setSubmissionError('');
    setSweetness('100%');
    setIce('Regular Ice');
    setQuantity(1);
  };

  // Actions
  const handleSelectOutlet = (outlet) => {
    setSelectedOutlet(outlet);
    if (setGlobalOutlet) {
      setGlobalOutlet(outlet);
    }
    setActiveStep('mode');
  };

  const handleSelectOrderMode = (mode) => {
    setOrderType(mode);
    setActiveStep('category');
  };

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setActiveStep('items');
  };

  const startCustomizing = (item) => {
    setCustomizingItem(item);
    setSweetness('100%');
    setIce('Regular Ice');
    setQuantity(1);
    setActiveStep('customize');
  };

  const handleAddItemToChatCart = () => {
    if (!customizingItem) return;
    const subtotal = customizingItem.price * quantity;
    const newItem = {
      productId: customizingItem._id,
      name: customizingItem.name,
      price: customizingItem.price,
      quantity,
      sweetness,
      ice,
      subtotal,
      image: customizingItem.image,
    };

    setChatCart((prev) => [...prev, newItem]);
    setCustomizingItem(null);
    setActiveStep('items');
  };

  const handleRemoveCartItem = (index) => {
    setChatCart((prev) => prev.filter((_, i) => i !== index));
  };

  const cartTotal = chatCart.reduce((acc, i) => acc + i.subtotal, 0);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!selectedOutlet?._id) {
      setSubmissionError('Please select a kitchen outlet first.');
      return;
    }
    if (chatCart.length === 0) {
      setSubmissionError('Your cart is empty. Please add items first.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setSubmissionError('Please enter your full name and WhatsApp phone number.');
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmissionError('');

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
        items: chatCart.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          sweetness: i.sweetness,
          ice: i.ice,
        })),
      };

      const res = await api.createOrder(orderPayload);
      if (res.success && res.data) {
        setPlacedOrder(res.data);
        setWhatsappUrl(res.whatsappUrl || '');
        setActiveStep('confirmed');

        if (onOrderSuccess) {
          onOrderSuccess(res.data, res.whatsappUrl);
        }
      } else {
        throw new Error(res.message || 'Failed to place order.');
      }
    } catch (err) {
      setSubmissionError(err.message || 'Could not place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = () => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Floating Trigger Button with official WhatsApp look */}
      {!isOpen && (
        <div className="fixed bottom-[5.25rem] right-3 sm:bottom-6 sm:right-6 z-40 flex items-center gap-3">
          {/* Friendly frosted glass tooltip bubble on hover/idle */}
          <div
            onClick={handleOpenChat}
            className="hidden sm:flex items-center gap-2 glass-dock text-white px-4 py-2 rounded-full text-xs font-semibold cursor-pointer hover:border-accent/50 transition-all hover:scale-105"
          >
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse"></span>
            <span>Order on WhatsApp 🧋 (Takeaway & Dine-In)</span>
          </div>

          <button
            onClick={handleOpenChat}
            aria-label="Open WhatsApp Chat Order Assistant"
            className="relative group w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white ring-2 ring-[#0E0B09]/90 shadow-[0_8px_24px_rgba(37,211,102,0.42)] flex items-center justify-center hover:bg-[#20BA56] hover:scale-110 active:scale-95 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
          >
            {/* SVG WhatsApp Logo */}
            <svg
              className="w-6 h-6 sm:w-8 sm:h-8 fill-current drop-shadow-xs"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.678.15-.2.301-.778.98-.954 1.18-.176.2-.352.226-.653.076-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.5-1.787-1.676-2.088-.176-.301-.019-.464.132-.614.136-.135.301-.352.452-.527.151-.176.201-.301.301-.502.1-.201.05-.377-.025-.527-.075-.15-.678-1.633-.929-2.235-.245-.586-.494-.506-.678-.515-.176-.009-.377-.01-.578-.01-.2 0-.527.075-.803.377-.276.301-1.054 1.03-1.054 2.511 0 1.482 1.079 2.912 1.23 3.113.15.201 2.124 3.243 5.145 4.548.718.31 1.279.496 1.716.635.722.23 1.379.197 1.898.12.579-.087 1.78-.727 2.03-1.43.251-.703.251-1.305.176-1.43-.075-.125-.276-.2-.577-.35zM12.04 2C6.518 2 2.03 6.488 2.03 12.01c0 1.93.548 3.738 1.498 5.279L2 22l4.863-1.488a9.957 9.957 0 0 0 5.177 1.498c5.522 0 10.01-4.488 10.01-10.01C22.05 6.488 17.562 2 12.04 2zm0 18.257c-1.65 0-3.18-.49-4.47-1.332l-.321-.21-2.88.882.894-2.81-.23-.339a8.212 8.212 0 0 1-1.283-4.438c0-4.567 3.713-8.28 8.28-8.28 4.568 0 8.28 3.713 8.28 8.28 0 4.567-3.712 8.279-8.28 8.279z" />
            </svg>

            {/* Pulsing online badge */}
            <span className="flex absolute -top-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#161311] border-2 border-white items-center justify-center">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#25D366] animate-ping"></span>
            </span>

            {/* Unread notification badge */}
            {unreadBadge && (
              <span className="hidden sm:flex absolute -top-1.5 -left-1.5 bg-[#FF4D3D] text-white text-[10px] font-bold w-5 h-5 rounded-full items-center justify-center border-2 border-[#161311] shadow-xs">
                1
              </span>
            )}
          </button>
        </div>
      )}

      {/* WhatsApp Interactive Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-24 right-3 sm:bottom-6 sm:right-6 z-50 w-[95vw] sm:w-[420px] h-[calc(100vh-115px)] sm:h-[640px] max-h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-white/15 bg-[#EFEAE2] animate-in fade-in slide-in-from-bottom-6 duration-200">
          
          {/* 1. WhatsApp Styled Header */}
          <div className="bg-[#075E54] text-white p-3.5 flex items-center justify-between border-b border-[#128C7E]/40 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#128C7E] flex items-center justify-center text-white font-bold border border-white/20">
                  <span className="text-lg">🧋</span>
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#25D366] border-2 border-[#075E54]"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm leading-tight text-white font-heading">
                    Dream Bubbles Kitchen
                  </h3>
                  <span className="bg-[#25D366]/20 text-[#25D366] text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase">
                    Verified
                  </span>
                </div>
                <p className="text-[11px] text-[#A6E3B8] flex items-center gap-1">
                  <span>●</span>
                  <span>Automated Assistant • Live Menu</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleReset}
                title="Reset conversation"
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Service Banner (Strictly Takeaway & Dine-In) */}
          <div className="bg-[#FBF7EF] border-b border-[#E2D3B8] px-3.5 py-1.5 text-[11px] text-[#14295A] flex items-center justify-between">
            <span className="font-semibold flex items-center gap-1.5">
              <span className="text-[#C9A24A]">✨</span>
              <span>Self Takeaway & In-Store Dine-In Only</span>
            </span>
            <span className="text-[10px] bg-[#B5443A]/10 text-[#B5443A] font-bold px-1.5 py-0.5 rounded">
              No Delivery
            </span>
          </div>

          {/* 2. Interactive Message Scroll Area */}
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs text-[#14295A]"
            style={{
              backgroundImage:
                'radial-gradient(#14295A 0.4px, transparent 0.4px), radial-gradient(#14295A 0.4px, #EFEAE2 0.4px)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 8px 8px',
              backgroundColor: '#ECE5DD',
            }}
          >
            {/* System Date Pill */}
            <div className="flex justify-center">
              <span className="bg-[#E1D9D1] text-[#54656F] text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-2xs">
                TODAY • KITCHEN ORDER AUTOMATION
              </span>
            </div>

            {/* BOT GREETING BUBBLE */}
            <div className="flex flex-col items-start space-y-1 max-w-[92%]">
              <div className="bg-white rounded-tr-xl rounded-b-xl p-3 shadow-xs border border-black/5 relative">
                <p className="font-medium text-xs leading-relaxed">
                  👋 Welcome to <strong className="text-[#14295A]">Dream Bubbles</strong>!
                  I can automatically build your order from our database and dispatch it directly to your selected kitchen branch.
                </p>
                <span className="text-[9px] text-[#667781] block text-right mt-1">
                  {formatTime()}
                </span>
              </div>
            </div>

            {/* ============================================================== */}
            {/* TEMPLATE STEP 1: OUTLET SELECTION FROM DATABASE */}
            {/* ============================================================== */}
            <div className="flex flex-col items-start space-y-2 max-w-[95%]">
              <div className="bg-white rounded-tr-xl rounded-b-xl p-3.5 shadow-xs border border-[#C9A24A]/30 w-full space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-gray-100">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#9C7A2E] flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-[#C9A24A]" />
                    <span>Step 1: Choose Kitchen Outlet</span>
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">{outlets.length} Outlets</span>
                </div>

                <p className="text-xs text-gray-700">
                  Select which outlet you want to prepare your order:
                </p>

                {/* Live Outlet Buttons from DB */}
                <div className="space-y-1.5 pt-1">
                  {outlets.map((outlet) => {
                    const isSelected = selectedOutlet?._id === outlet._id;
                    return (
                      <button
                        key={outlet._id}
                        type="button"
                        onClick={() => handleSelectOutlet(outlet)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#EBF7EE] border-[#25D366] text-[#075E54] shadow-xs'
                            : 'bg-[#F9F9F9] border-gray-200 hover:bg-[#F3EADB] hover:border-[#C9A24A]'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-xs flex items-center gap-1.5">
                            <span>{outlet.name}</span>
                            {isSelected && (
                              <span className="text-[9px] bg-[#25D366] text-white px-1.5 py-0.2 rounded font-bold">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-500 line-clamp-1">{outlet.address || outlet.city}</p>
                          <div className="text-[9px] text-[#9C7A2E] font-medium flex items-center gap-2">
                            <span>🕒 {outlet.openingHours || '10:00 AM - 10:00 PM'}</span>
                            <span>•</span>
                            <span>📞 {outlet.phone}</span>
                          </div>
                        </div>
                        <div className="shrink-0 mt-1">
                          <span className="text-[10px] font-bold text-[#14295A] bg-white px-2 py-1 rounded border border-gray-200 flex items-center gap-1">
                            Select <ChevronRight className="w-3 h-3 text-[#C9A24A]" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* USER OUTLET SELECTION CONFIRMATION (Sent Bubble) */}
            {selectedOutlet && (
              <div className="flex justify-end">
                <div className="bg-[#DCF8C6] rounded-tl-xl rounded-b-xl p-2.5 shadow-xs max-w-[85%] text-xs">
                  <div className="font-semibold text-[#075E54] flex items-center gap-1">
                    <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1]" />
                    <span>Kitchen: {selectedOutlet.name}</span>
                  </div>
                  <span className="text-[9px] text-[#667781] block text-right mt-0.5">
                    {formatTime()}
                  </span>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP 2: ORDER MODE (Strictly Dine-In & Takeaway) */}
            {/* ============================================================== */}
            {selectedOutlet && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%]">
                <div className="bg-white rounded-tr-xl rounded-b-xl p-3.5 shadow-xs border border-gray-200 w-full space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#14295A] flex items-center gap-1">
                      <Utensils className="w-3.5 h-3.5 text-[#C9A24A]" />
                      <span>Step 2: Service Mode (No Delivery)</span>
                    </span>
                  </div>

                  <p className="text-xs text-gray-700">
                    How will you be receiving this order at <strong className="text-[#14295A]">{selectedOutlet.name}</strong>?
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectOrderMode('Takeaway')}
                      className={`p-2.5 rounded-lg border text-xs font-bold text-center flex flex-col items-center gap-1 transition-all ${
                        orderType === 'Takeaway' && activeStep !== 'outlet'
                          ? 'bg-[#EBF7EE] border-[#25D366] text-[#075E54] shadow-xs'
                          : 'bg-[#F9F9F9] border-gray-200 hover:bg-[#F3EADB]'
                      }`}
                    >
                      <Store className="w-4 h-4 text-[#C9A24A]" />
                      <span>🥡 Self Takeaway</span>
                      <span className="text-[9px] font-normal text-gray-500">Pick up at kitchen</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectOrderMode('Dine-In')}
                      className={`p-2.5 rounded-lg border text-xs font-bold text-center flex flex-col items-center gap-1 transition-all ${
                        orderType === 'Dine-In' && activeStep !== 'outlet'
                          ? 'bg-[#EBF7EE] border-[#25D366] text-[#075E54] shadow-xs'
                          : 'bg-[#F9F9F9] border-gray-200 hover:bg-[#F3EADB]'
                      }`}
                    >
                      <Utensils className="w-4 h-4 text-[#C9A24A]" />
                      <span>🍽️ Dine-In</span>
                      <span className="text-[9px] font-normal text-gray-500">Serve at table / store</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* USER MODE CONFIRMATION */}
            {selectedOutlet && activeStep !== 'outlet' && activeStep !== 'mode' && (
              <div className="flex justify-end">
                <div className="bg-[#DCF8C6] rounded-tl-xl rounded-b-xl p-2.5 shadow-xs max-w-[85%] text-xs">
                  <div className="font-semibold text-[#075E54] flex items-center gap-1">
                    <CheckCheck className="w-3.5 h-3.5 text-[#34B7F1]" />
                    <span>Mode: {orderType === 'Dine-In' ? '🍽️ Dine-In' : '🥡 Self Takeaway'}</span>
                  </div>
                  <span className="text-[9px] text-[#667781] block text-right mt-0.5">
                    {formatTime()}
                  </span>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP 3: CATEGORY SELECTION */}
            {/* ============================================================== */}
            {selectedOutlet && activeStep !== 'outlet' && activeStep !== 'mode' && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%]">
                <div className="bg-white rounded-tr-xl rounded-b-xl p-3.5 shadow-xs border border-gray-200 w-full space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#14295A] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#C9A24A]" />
                      <span>Step 3: Select Category</span>
                    </span>
                  </div>

                  <p className="text-xs text-gray-700">Choose a menu section to browse items:</p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('all')}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        selectedCategory === 'all'
                          ? 'bg-[#14295A] text-white shadow-xs'
                          : 'bg-[#F3EADB] text-[#14295A] hover:bg-[#E2D3B8]'
                      }`}
                    >
                      ✨ All Items
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => handleSelectCategory(cat._id)}
                        className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          selectedCategory === cat._id
                            ? 'bg-[#14295A] text-white shadow-xs'
                            : 'bg-[#F3EADB] text-[#14295A] hover:bg-[#E2D3B8]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP 4: ITEM LIST & SELECTION */}
            {/* ============================================================== */}
            {selectedOutlet && (activeStep === 'items' || activeStep === 'customize' || activeStep === 'details' || activeStep === 'confirmed') && (
              <div className="flex flex-col items-start space-y-2 max-w-[98%]">
                <div className="bg-white rounded-tr-xl rounded-b-xl p-3.5 shadow-xs border border-gray-200 w-full space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#14295A] flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C9A24A]" />
                      <span>Step 4: Select Kitchen Items ({products.length})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveStep('category')}
                      className="text-[10px] text-[#3A5BA0] hover:underline"
                    >
                      Filter Category
                    </button>
                  </div>

                  {loadingProducts ? (
                    <div className="py-4 text-center text-xs text-gray-500">
                      Loading available kitchen items...
                    </div>
                  ) : products.length === 0 ? (
                    <div className="py-3 text-center text-xs text-gray-500">
                      No items available in this category for this outlet.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {products.map((item) => (
                        <div
                          key={item._id}
                          className="p-2 rounded-lg bg-[#FAF8F5] border border-gray-200 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.image && (
                              <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-100 shrink-0">
                                <SafeImage
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs text-[#14295A] truncate">{item.name}</h4>
                              <p className="text-[10px] text-gray-500 line-clamp-1">
                                {item.description || 'Artisan handcrafted brew'}
                              </p>
                              <span className="font-bold text-xs text-[#9C7A2E]">₹{item.price}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => startCustomizing(item)}
                            className="shrink-0 bg-[#25D366] text-white hover:bg-[#20BA56] text-xs font-bold px-2.5 py-1.5 rounded-md flex items-center gap-1 shadow-2xs"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP: INLINE DRINK CUSTOMIZATION */}
            {/* ============================================================== */}
            {activeStep === 'customize' && customizingItem && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%] animate-in fade-in duration-150">
                <div className="bg-[#FFFDF9] rounded-tr-xl rounded-b-xl p-3.5 shadow-md border-2 border-[#C9A24A] w-full space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#E2D3B8]">
                    <div>
                      <h4 className="font-bold text-xs text-[#14295A]">
                        Customize: {customizingItem.name}
                      </h4>
                      <span className="text-[10px] text-[#9C7A2E] font-semibold">
                        Base: ₹{customizingItem.price}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveStep('items')}
                      className="p-1 rounded text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Sweetness */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-600">Sweetness Level</label>
                    <div className="flex flex-wrap gap-1">
                      {SWEETNESS_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSweetness(opt)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                            sweetness === opt
                              ? 'bg-[#14295A] text-white border-[#14295A]'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-[#F3EADB]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ice */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-600">Ice Level</label>
                    <div className="flex flex-wrap gap-1">
                      {ICE_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setIce(opt)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                            ice === opt
                              ? 'bg-[#14295A] text-white border-[#14295A]'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-[#F3EADB]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity & Confirm */}
                  <div className="pt-2 border-t border-[#E2D3B8] flex items-center justify-between">
                    <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-0.5 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-xs px-1.5">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddItemToChatCart}
                      className="bg-[#25D366] hover:bg-[#20BA56] text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-xs flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Add (₹{customizingItem.price * quantity})</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* CART BASKET SUMMARY BUBBLE */}
            {/* ============================================================== */}
            {chatCart.length > 0 && activeStep !== 'customize' && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%]">
                <div className="bg-[#F8FFF9] rounded-tr-xl rounded-b-xl p-3.5 shadow-xs border border-[#25D366]/40 w-full space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-[#25D366]/20">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#075E54] flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Current WhatsApp Order ({chatCart.length} items)</span>
                    </span>
                    <span className="font-bold text-xs text-[#075E54]">₹{cartTotal}</span>
                  </div>

                  <div className="space-y-1.5">
                    {chatCart.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs py-1 border-b border-gray-100 last:border-0"
                      >
                        <div>
                          <span className="font-bold text-gray-800">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="text-[10px] text-gray-500 block">
                            [{item.sweetness}, {item.ice}]
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-800">₹{item.subtotal}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCartItem(idx)}
                            className="text-gray-400 hover:text-red-500 text-[11px]"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {activeStep !== 'details' && activeStep !== 'confirmed' && (
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveStep('items')}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 font-semibold py-1.5 px-2 rounded-lg text-center hover:bg-gray-50 text-[11px]"
                      >
                        + Add More
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStep('details')}
                        className="flex-1 bg-[#25D366] hover:bg-[#20BA56] text-white font-bold py-1.5 px-2 rounded-lg text-center shadow-xs text-[11px] flex items-center justify-center gap-1"
                      >
                        <span>Checkout</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP 5: CUSTOMER INFORMATION FORM */}
            {/* ============================================================== */}
            {activeStep === 'details' && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%] animate-in fade-in duration-150">
                <form
                  onSubmit={handleSubmitOrder}
                  className="bg-white rounded-tr-xl rounded-b-xl p-3.5 shadow-md border border-[#14295A]/30 w-full space-y-2.5"
                >
                  <div className="pb-1 border-b border-gray-100">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#14295A]">
                      Step 5: Customer Details for Ticket
                    </span>
                    <p className="text-[11px] text-gray-500">
                      We will create your order at {selectedOutlet.name} ({orderType}):
                    </p>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Full Name *"
                      required
                      className="w-full px-2.5 py-1.5 rounded-md border border-gray-300 text-xs text-[#14295A] focus:border-[#25D366] focus:outline-none bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="WhatsApp Mobile Number *"
                      required
                      className="w-full px-2.5 py-1.5 rounded-md border border-gray-300 text-xs text-[#14295A] focus:border-[#25D366] focus:outline-none bg-[#FAF8F5]"
                    />
                  </div>

                  {orderType === 'Dine-In' && (
                    <div>
                      <input
                        type="text"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        placeholder="Table / Seat Number (Optional)"
                        className="w-full px-2.5 py-1.5 rounded-md border border-gray-300 text-xs text-[#14295A] focus:border-[#25D366] focus:outline-none bg-[#FAF8F5]"
                      />
                    </div>
                  )}

                  <div>
                    <input
                      type="text"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Special kitchen notes (e.g. less boba, straw)"
                      className="w-full px-2.5 py-1.5 rounded-md border border-gray-300 text-xs text-[#14295A] focus:border-[#25D366] focus:outline-none bg-[#FAF8F5]"
                    />
                  </div>

                  {submissionError && (
                    <div className="p-2 rounded bg-red-50 border border-red-200 text-red-600 text-[11px]">
                      {submissionError}
                    </div>
                  )}

                  <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#14295A]">
                    <span>Total Payable:</span>
                    <span>₹{cartTotal}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#25D366] hover:bg-[#20BA56] disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg text-xs shadow-md flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {isSubmitting ? (
                      <span>Placing Order in System...</span>
                    ) : (
                      <>
                        <span>🚀 Confirm Order & Open WhatsApp</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* ============================================================== */}
            {/* TEMPLATE STEP 6: CONFIRMATION & DIRECT WHATSAPP ACTION */}
            {/* ============================================================== */}
            {activeStep === 'confirmed' && placedOrder && (
              <div className="flex flex-col items-start space-y-2 max-w-[95%] animate-in zoom-in-95 duration-200">
                <div className="bg-[#EBF7EE] rounded-tr-xl rounded-b-xl p-4 shadow-md border-2 border-[#25D366] w-full space-y-3">
                  <div className="text-center space-y-1">
                    <span className="text-2xl">🎉</span>
                    <h3 className="font-bold text-sm text-[#075E54]">Order Ticket Confirmed!</h3>
                    <p className="text-[11px] text-gray-600">
                      Ticket <strong>#{placedOrder.orderNumber}</strong> has been saved to the {selectedOutlet.name} kitchen system.
                    </p>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-[#25D366]/30 text-xs space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Kitchen Outlet:</span>
                      <strong className="text-gray-800">{selectedOutlet.name}</strong>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Service Mode:</span>
                      <strong className="text-gray-800">{orderType}</strong>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Customer:</span>
                      <strong className="text-gray-800">{customerName}</strong>
                    </div>
                    <div className="flex justify-between text-gray-600 pt-1 border-t border-gray-100 font-bold text-sm text-[#075E54]">
                      <span>Total:</span>
                      <span>₹{placedOrder.totalAmount || cartTotal}</span>
                    </div>
                  </div>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#25D366] hover:bg-[#20BA56] text-white font-bold py-2.5 px-3 rounded-lg text-xs shadow-md flex items-center justify-center gap-2 text-center transition-all hover:scale-[1.02]"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.301-.15-1.78-.879-2.056-.98-.276-.1-.477-.15-.678.15-.2.301-.778.98-.954 1.18-.176.2-.352.226-.653.076-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.5-1.787-1.676-2.088-.176-.301-.019-.464.132-.614.136-.135.301-.352.452-.527.151-.176.201-.301.301-.502.1-.201.05-.377-.025-.527-.075-.15-.678-1.633-.929-2.235-.245-.586-.494-.506-.678-.515-.176-.009-.377-.01-.578-.01-.2 0-.527.075-.803.377-.276.301-1.054 1.03-1.054 2.511 0 1.482 1.079 2.912 1.23 3.113.15.201 2.124 3.243 5.145 4.548.718.31 1.279.496 1.716.635.722.23 1.379.197 1.898.12.579-.087 1.78-.727 2.03-1.43.251-.703.251-1.305.176-1.43-.075-.125-.276-.2-.577-.35zM12.04 2C6.518 2 2.03 6.488 2.03 12.01c0 1.93.548 3.738 1.498 5.279L2 22l4.863-1.488a9.957 9.957 0 0 0 5.177 1.498c5.522 0 10.01-4.488 10.01-10.01C22.05 6.488 17.562 2 12.04 2zm0 18.257c-1.65 0-3.18-.49-4.47-1.332l-.321-.21-2.88.882.894-2.81-.23-.339a8.212 8.212 0 0 1-1.283-4.438c0-4.567 3.713-8.28 8.28-8.28 4.568 0 8.28 3.713 8.28 8.28 0 4.567-3.712 8.279-8.28 8.279z" />
                      </svg>
                      <span>Send Ticket on WhatsApp to Barista</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-1.5 px-3 rounded-lg text-xs hover:bg-gray-50 text-center"
                  >
                    Start Another Order
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* 3. WhatsApp Message Input Footer (with Quick Actions) */}
          <div className="bg-[#F0F2F5] p-2.5 border-t border-gray-200 flex items-center justify-between gap-2">
            <div className="flex-1 bg-white rounded-full px-3 py-1.5 border border-gray-200 text-xs text-gray-500 flex items-center justify-between">
              <span className="truncate">
                {selectedOutlet ? `Outlet: ${selectedOutlet.name}` : 'Select an outlet above'}
              </span>
              <span className="text-[10px] text-[#25D366] font-bold shrink-0">
                {chatCart.length} in cart (₹{cartTotal})
              </span>
            </div>

            {chatCart.length > 0 && activeStep !== 'details' && activeStep !== 'confirmed' && (
              <button
                type="button"
                onClick={() => setActiveStep('details')}
                className="bg-[#25D366] hover:bg-[#20BA56] text-white p-2 rounded-full shadow-xs shrink-0"
                title="Checkout"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      )}
    </>
  );
}
