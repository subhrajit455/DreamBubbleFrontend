import React, { useState, useEffect, useCallback } from 'react';
import {
  MENU_ITEMS,
  INITIAL_FAVORITES,
  INITIAL_ORDERS,
  formatPrice,
} from '../data/menu';
import { useToast } from '../context/ToastContext';
import ChickenFireVideo from '../components/storefront/ChickenFireVideo';
import HomeScreen from '../components/storefront/HomeScreen';
import ProductDetailScreen from '../components/storefront/ProductDetailScreen';
import CartSheet from '../components/storefront/CartSheet';

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

export default function CustomerHome() {
  const { toast } = useToast();

  // Persisted UX State (defaults to Chicken category)
  const [selectedCategory, setSelectedCategory] = useState(() =>
    readStorage('db_selected_category_v2', 'Chicken')
  );
  const [searchQuery, setSearchQuery] = useState(() =>
    readStorage('db_search_query', '')
  );
  const [favorites, setFavorites] = useState(() =>
    readStorage('db_favorites', INITIAL_FAVORITES)
  );
  const [cart, setCart] = useState(() => readStorage('db_cart', []));
  const [orders, setOrders] = useState(() => readStorage('db_orders', INITIAL_ORDERS));
  const [appliedPromo, setAppliedPromo] = useState(() =>
    readStorage('db_promo', null)
  );

  // Navigation State
  const [activeTab, setActiveTab] = useState('home');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => writeStorage('db_selected_category_v2', selectedCategory), [selectedCategory]);
  useEffect(() => writeStorage('db_search_query', searchQuery), [searchQuery]);
  useEffect(() => writeStorage('db_favorites', favorites), [favorites]);
  useEffect(() => writeStorage('db_cart', cart), [cart]);
  useEffect(() => writeStorage('db_orders', orders), [orders]);
  useEffect(() => writeStorage('db_promo', appliedPromo), [appliedPromo]);

  const runWithTransition = useCallback((fn) => {
    if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  }, []);

  const handleToggleFavorite = useCallback((itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const handleOpenProduct = useCallback(
    (item) => {
      runWithTransition(() => {
        setSelectedItem(item);
        setIsDetailOpen(true);
      });
    },
    [runWithTransition]
  );

  const handleAddToCart = useCallback(
    ({ item, size = 'Regular', addOns = [], unitPrice, quantity = 1 }) => {
      const price = unitPrice ?? item.price;
      const cartKey = `${item.id}::${size}::${addOns.slice().sort().join(',')}`;

      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === cartKey);
        if (existing) {
          return prev.map((c) =>
            c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c
          );
        }
        return [
          ...prev,
          {
            cartKey,
            id: item.id,
            name: item.name,
            image: item.image,
            size,
            addOns,
            unitPrice: price,
            quantity,
          },
        ];
      });

      setIsDetailOpen(false);
      toast.success(`Added ${quantity}× ${item.name} (${formatPrice(price * quantity)})`, 'Added to Cart');
      setIsCartOpen(true);
    },
    [toast]
  );

  const handleQuickAdd = useCallback(
    (item) => {
      handleAddToCart({
        item,
        size: 'Regular',
        addOns: [],
        unitPrice: item.price,
        quantity: 1,
      });
    },
    [handleAddToCart]
  );

  const handleUpdateCartQty = useCallback((cartKey, nextQty) => {
    setCart((prev) =>
      nextQty <= 0
        ? prev.filter((c) => c.cartKey !== cartKey)
        : prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: nextQty } : c))
    );
  }, []);

  const handleRemoveCartItem = useCallback((cartKey) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }, []);

  const handleApplyOffer = useCallback(
    (offer) => {
      setAppliedPromo(offer.code);
      const linked = MENU_ITEMS.find((i) => i.id === offer.linkedItemId);
      if (linked) {
        handleQuickAdd(linked);
      } else {
        setIsCartOpen(true);
      }
      toast.success(`Promo ${offer.code} applied!`, offer.title);
    },
    [handleQuickAdd, toast]
  );

  const handlePlaceOrder = useCallback(
    ({ items, total, orderType = 'Takeaway', tableNumber = '' }) => {
      const newOrder = {
        id: `DB-${Math.floor(1000 + Math.random() * 9000)}`,
        date: 'Just now',
        status: 'Preparing',
        orderType,
        tableNumber,
        items: items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.unitPrice,
          size: i.size,
          addOns: i.addOns,
        })),
        total,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedPromo(null);
      setIsCartOpen(false);
      setIsDetailOpen(false);
      setActiveTab('orders');
      toast.success(`Order #${newOrder.id} is being prepared!`, 'Order Confirmed');
    },
    [toast]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden bg-gradient-to-br from-[#0B0907] via-[#120C08] to-[#1A110A]">
      {/* Ambient Chicken-on-Fire Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ChickenFireVideo
          className="w-full h-full opacity-[0.18] blur-lg scale-105"
          videoClassName="w-full h-full object-cover"
          showEmbers={false}
        />
      </div>

      {/* Soft Warm Orange/Amber Bokeh Corner Glows */}
      <div
        aria-hidden="true"
        className="fixed -top-28 -left-24 w-96 h-96 rounded-full bg-[#FF9A1F]/15 blur-[110px] pointer-events-none z-0"
      />
      <div
        aria-hidden="true"
        className="fixed -bottom-32 -right-24 w-[460px] h-[460px] rounded-full bg-[#F57C00]/15 blur-[130px] pointer-events-none z-0"
      />

      {/* Full-Width Responsive Web Application */}
      <div className="relative z-10">
        <HomeScreen
          items={MENU_ITEMS}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          orders={orders}
          cartCount={cartCount}
          onOpenProduct={handleOpenProduct}
          onQuickAdd={handleQuickAdd}
          onApplyOffer={handleApplyOffer}
          onOpenCart={() => setIsCartOpen(true)}
        />
      </div>

      {/* Product Detail & Customize Modal Sheet */}
      <ProductDetailScreen
        item={selectedItem}
        isOpen={isDetailOpen}
        isFavorite={favorites.includes(selectedItem?.id)}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => runWithTransition(() => setIsDetailOpen(false))}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Slide-In / Bottom Sheet */}
      <CartSheet
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        appliedPromo={appliedPromo}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearPromo={() => setAppliedPromo(null)}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
