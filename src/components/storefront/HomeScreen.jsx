import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Tag,
  Clock,
  Heart,
  CheckCircle2,
  Truck,
  ChefHat,
  Sparkles,
  ShoppingBag,
  Flame,
  LogOut,
  LogIn,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { CATEGORIES, OFFERS, MOCK_USER, formatPrice } from '../../data/menu';
import { useAuth } from '../../context/AuthContext';
import CategoryTile from './CategoryTile';
import FoodCard from './FoodCard';
import PromoBanner from './PromoBanner';
import BottomNav from './BottomNav';

const STATUS_STYLE = {
  Delivered: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/35',
  Preparing: 'bg-[#FF9A1F]/15 text-[#FF9A1F] border-[#FF9A1F]/35',
  'On the way': 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/35',
};

const DESKTOP_TABS = [
  { id: 'home', label: 'Menu' },
  { id: 'offers', label: 'Offers' },
  { id: 'orders', label: 'Orders' },
  { id: 'favorite', label: 'Favorites' },
];

export default function HomeScreen({
  items,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  favorites,
  onToggleFavorite,
  orders,
  cartCount,
  onOpenProduct,
  onQuickAdd,
  onApplyOffer,
  onOpenCart,
}) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const profileRef = useRef(null);

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [viewAll, setViewAll] = useState(false);
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [showFilterRow, setShowFilterRow] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const displayName = user?.name || MOCK_USER.name;
  const displayFullName = user?.name || MOCK_USER.fullName;
  const displayEmail = user?.email || MOCK_USER.email;
  const displayAvatar = user?.avatarUrl || MOCK_USER.avatar;

  useEffect(() => {
    if (!showProfileMenu) return;
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showProfileMenu]);

  // Debounce live search (180ms)
  useEffect(() => {
    const t = setTimeout(() => {
      onSearchChange(localSearch);
    }, 180);
    return () => clearTimeout(t);
  }, [localSearch, onSearchChange]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (spicyOnly && !item.badge) return false;
      const matchesCat =
        viewAll || q.length > 0 || selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [items, selectedCategory, searchQuery, viewAll, spicyOnly]);

  const favoriteItems = useMemo(
    () => items.filter((item) => favorites.includes(item.id)),
    [items, favorites]
  );

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Sticky Frosted-Glass Web Header */}
      <header className="sticky top-0 z-50 bg-[#0E0B09]/90 backdrop-blur-2xl border-b border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Dream Bubbles Brand */}
          <button
            type="button"
            onClick={() => {
              onTabChange('home');
              setViewAll(false);
            }}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <div className="w-9 h-9 rounded-full bg-[#FF9A1F]/15 border border-[#FF9A1F]/35 flex items-center justify-center text-[#FF9A1F] shrink-0">
              <Flame className="w-4 h-4 fill-[#FF9A1F]" />
            </div>
            <div className="min-w-0">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-white block leading-tight truncate">
                Dream <span className="text-[#FF9A1F]">Bubbles</span>
              </span>
              <span className="hidden sm:block text-[10px] text-white/55 font-medium">
                Good Food, Good Mood!
              </span>
            </div>
          </button>

          {/* Center: Desktop/Tablet Navigation Pills */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 db-glass rounded-full p-1">
            {DESKTOP_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active ? 'db-orange-btn text-white' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'favorite' && favorites.length > 0 && (
                    <span className="ml-1.5 text-[10px] opacity-80">({favorites.length})</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Cart Pill + Alex Profile Avatar */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart with ${cartCount} items`}
              className="px-3.5 sm:px-4 py-2 rounded-full db-orange-btn text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="bg-black/30 text-white text-[11px] font-extrabold px-1.5 py-0.2 rounded-full border border-white/20">
                  {cartCount}
                </span>
              )}
            </button>

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu((v) => !v)}
                aria-label="Profile menu"
                aria-expanded={showProfileMenu}
                className={`relative w-10 h-10 rounded-full border overflow-visible db-glass-btn p-0.5 transition-all ${
                  showProfileMenu ? 'border-[#FF9A1F] ring-2 ring-[#FF9A1F]/35' : 'border-white/25'
                }`}
              >
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="w-full h-full rounded-full object-cover"
                />
                {MOCK_USER.hasNotification && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF4D3D] ring-2 ring-[#0B0907]" />
                )}
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2.5 w-68 sm:w-72 bg-[#16120F]/95 backdrop-blur-2xl border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.9)] rounded-[22px] p-4 z-50 animate-scale-in space-y-2.5">
                  <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                    <img
                      src={displayAvatar}
                      alt={displayName}
                      className="w-11 h-11 rounded-full object-cover border border-[#FF9A1F]/60 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-white truncate">{displayFullName}</div>
                      <div className="text-[11px] text-white/60 truncate">{displayEmail}</div>
                    </div>
                  </div>

                  <div className="space-y-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onTabChange('orders');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/[0.06] text-xs text-white/90 hover:text-[#FF9A1F] font-semibold transition-colors"
                    >
                      Past Orders ({orders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onTabChange('favorite');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/[0.06] text-xs text-white/90 hover:text-[#FF9A1F] font-semibold transition-colors"
                    >
                      Favorites ({favorites.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onOpenCart();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-white/[0.06] text-xs text-white/90 hover:text-[#FF9A1F] font-semibold transition-colors"
                    >
                      Open Cart ({cartCount})
                    </button>

                    {isAuthenticated && user?.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#FF9A1F]/10 hover:bg-[#FF9A1F]/20 text-xs font-bold text-[#FF9A1F] transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Admin Portal</span>
                      </Link>
                    )}

                    {isAuthenticated && user?.role === 'outlet' && (
                      <Link
                        to="/outlet"
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-xs font-bold text-[#22C55E] transition-colors"
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>Outlet Portal</span>
                      </Link>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/10">
                    {isAuthenticated ? (
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                          navigate('/login');
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-[#EF4444]/15 hover:bg-[#EF4444]/25 border border-[#EF4444]/30 text-[#EF4444] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/login');
                        }}
                        className="w-full py-2 px-3 rounded-xl db-orange-btn text-xs font-bold flex items-center justify-center gap-2"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In / Log Out</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Content (Increased Content Width) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-5 sm:pt-8 pb-28 md:pb-14 space-y-6 sm:space-y-8">
        {activeTab === 'home' && (
          <>
            {/* Responsive Hero + Promo Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
              {/* Left: Greeting + Headline + Search */}
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs sm:text-sm font-medium text-white/70 flex items-center gap-1.5">
                    <span>Hi, {displayName.split(' ')[0]}</span>
                    <span aria-hidden="true">👋</span>
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-[1.08]">
                    Good Food
                    <br />
                    Good <span className="text-[#FF9A1F]">Mood!</span>
                  </h1>
                </div>

                {/* Glass Search Bar */}
                <div className="space-y-2.5 max-w-md">
                  <div className="db-glass rounded-full h-12 px-4 flex items-center gap-3 focus-within:border-[#FF9A1F]/65 transition-colors">
                    <Search strokeWidth={1.75} className="w-4 h-4 text-white/55 shrink-0" />
                    <input
                      type="text"
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      placeholder="Search your favorite food"
                      aria-label="Search your favorite food"
                      className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-white/45 focus:outline-none min-w-0"
                    />
                    {localSearch && (
                      <button
                        type="button"
                        onClick={() => setLocalSearch('')}
                        aria-label="Clear search"
                        className="text-white/50 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowFilterRow((v) => !v)}
                      aria-label="Filter menu"
                      className={`p-1.5 rounded-full transition-colors ${
                        showFilterRow || spicyOnly
                          ? 'text-[#FF9A1F] bg-[#FF9A1F]/15'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      <SlidersHorizontal strokeWidth={1.75} className="w-4 h-4" />
                    </button>
                  </div>

                  {showFilterRow && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setSpicyOnly((v) => !v)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          spicyOnly ? 'db-orange-btn' : 'db-glass text-white/75'
                        }`}
                      >
                        🔥 Spicy & Hot Only
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setViewAll(true);
                          onSelectCategory('All');
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          viewAll ? 'db-orange-btn' : 'db-glass text-white/75'
                        }`}
                      >
                        Show All ({items.length})
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Promo Banner Card with Chicken-on-Fire Video */}
              <div className="lg:col-span-7">
                <PromoBanner
                  onOrderNow={() => {
                    const comboTarget =
                      items.find((i) => i.id === 'fire-grilled-chicken') ||
                      items.find((i) => i.id === 'spicy-chicken-burger') ||
                      items[0];
                    if (comboTarget) onOpenProduct(comboTarget);
                  }}
                />
              </div>
            </section>

            {/* Category Tiles */}
            <section aria-label="Food categories" className="flex items-center gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar py-1">
              <button
                type="button"
                onClick={() => {
                  setViewAll(true);
                  onSelectCategory('All');
                }}
                aria-pressed={viewAll || selectedCategory === 'All'}
                className={`min-w-[68px] sm:min-w-[82px] px-3 py-2.5 sm:py-3 rounded-[18px] flex flex-col items-center justify-center gap-1.5 shrink-0 ${
                  viewAll || selectedCategory === 'All'
                    ? 'db-cat-tile-active text-white'
                    : 'db-cat-tile text-white/70 hover:text-white'
                }`}
              >
                <span className="text-xl sm:text-2xl leading-none" aria-hidden="true">🔥</span>
                <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">All</span>
              </button>

              {CATEGORIES.map((cat) => (
                <CategoryTile
                  key={cat.id}
                  category={cat}
                  isActive={!viewAll && selectedCategory === cat.id}
                  onSelect={(id) => {
                    setViewAll(false);
                    onSelectCategory(id);
                  }}
                />
              ))}
            </section>

            {/* Popular Now / Menu Grid */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                    {localSearch.trim()
                      ? 'Search Results'
                      : viewAll || selectedCategory === 'All'
                      ? 'All Menu Items'
                      : `${selectedCategory} Favorites`}
                  </h2>
                  <p className="text-xs text-white/55 hidden sm:block">
                    Tap any dish to customize size, spice, and flame-grilled add-ons.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewAll((v) => !v)}
                  className="text-xs sm:text-sm font-semibold text-[#FF9A1F] hover:text-white transition-colors"
                >
                  {viewAll ? 'Filter by Category' : 'View All'}
                </button>
              </div>

              {filteredItems.length === 0 ? (
                <div className="db-glass rounded-[22px] p-10 text-center space-y-2.5">
                  <p className="text-sm font-bold text-white">No food matches "{localSearch}"</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLocalSearch('');
                      setSpicyOnly(false);
                      setViewAll(false);
                    }}
                    className="px-5 py-2 rounded-full db-orange-btn text-xs"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {filteredItems.map((item) => (
                    <FoodCard
                      key={item.id}
                      item={item}
                      isFavorite={favorites.includes(item.id)}
                      onToggleFavorite={onToggleFavorite}
                      onSelect={onOpenProduct}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* OFFERS TAB */}
        {activeTab === 'offers' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Hot Offers</h1>
              <p className="text-xs sm:text-sm text-white/60">Tap any deal to apply its promo code to your cart.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {OFFERS.map((offer) => (
                <div key={offer.id} className="db-glass rounded-[22px] p-4 flex items-center gap-3.5">
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#1A120D]"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="db-badge-spicy text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {offer.subtitle}
                      </span>
                      <span className="text-[11px] text-white/55 font-medium">{offer.tag}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate">{offer.title}</h3>
                    <p className="text-xs text-white/60 line-clamp-2">{offer.description}</p>
                    <button
                      type="button"
                      onClick={() => onApplyOffer(offer)}
                      className="mt-1 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full db-orange-btn text-xs"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Apply {offer.code}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-extrabold text-white">Your Orders</h1>
                <p className="text-xs sm:text-sm text-white/60">Live & past orders for {MOCK_USER.name}</p>
              </div>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="px-4 py-2 rounded-full db-orange-btn text-xs"
                >
                  Cart ({cartCount})
                </button>
              )}
            </div>

            {orders.length === 0 ? (
              <div className="db-glass rounded-[22px] p-10 text-center space-y-2">
                <Tag className="w-8 h-8 mx-auto text-white/35" />
                <p className="text-sm font-bold text-white">No orders yet</p>
                <p className="text-xs text-white/55">Place your first order from the Menu tab.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {orders.map((ord) => {
                  const StatusIcon =
                    ord.status === 'Delivered'
                      ? CheckCircle2
                      : ord.status === 'On the way'
                      ? Truck
                      : ChefHat;
                  return (
                    <div key={ord.id} className="db-glass rounded-[22px] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-extrabold text-white">#{ord.id}</span>
                          <span className="text-[11px] text-white/50 ml-2 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {ord.date}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            STATUS_STYLE[ord.status] || STATUS_STYLE.Preparing
                          }`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {ord.status}
                        </span>
                      </div>

                      <div className="space-y-1 border-t border-white/10 pt-2.5">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-white/80">
                            <span className="truncate pr-2">
                              {it.quantity}× {it.name}
                            </span>
                            <span className="font-semibold shrink-0">
                              {formatPrice(it.price * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs font-extrabold">
                        <span className="text-white/60">Total Paid</span>
                        <span className="text-[#FF9A1F] text-sm">{formatPrice(ord.total)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* FAVORITE TAB */}
        {activeTab === 'favorite' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Favorites</h1>
              <p className="text-xs sm:text-sm text-white/60">Your saved cravings ready for quick re-order.</p>
            </div>

            {favoriteItems.length === 0 ? (
              <div className="db-glass rounded-[22px] p-10 text-center space-y-2">
                <Heart className="w-8 h-8 mx-auto text-white/35" />
                <p className="text-sm font-bold text-white">No favorites yet</p>
                <p className="text-xs text-white/55">
                  Tap the heart icon on any dish to save it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {favoriteItems.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    isFavorite={true}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onOpenProduct}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Floating Glass Bottom Nav (< 768px) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
        <BottomNav
          activeTab={activeTab}
          onChangeTab={onTabChange}
          cartCount={cartCount}
          favoriteCount={favorites.length}
        />
      </div>
    </div>
  );
}
