import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Search,
  Clock,
  CupSoda,
  ChevronRight,
  Utensils,
  MessageSquare,
  Flame,
  Sparkles,
  SlidersHorizontal,
  Heart,
  X,
} from 'lucide-react';
import { useOutlet } from '../context/OutletContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/apiClient';
import ProductCard, { ProductCustomizeModal } from '../components/customer/ProductCard';
import CategoryFilter from '../components/customer/CategoryFilter';
import SafeImage from '../components/common/SafeImage';
import { useBestsellerProduct } from '../hooks/useBestsellerProduct';
import { hasOutletLocation, getGoogleMapsSearchUrl } from '../utils/outletLinks';

export default function CustomerHome() {
  const { selectedOutlet, detectLocation, isLocating } = useOutlet();
  const { setIsCartOpen, cartCount, favorites, isFavorite } = useCart();
  const { user } = useAuth();
  const { bestseller, loading: bestsellerLoading } = useBestsellerProduct();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [spotlightModalProduct, setSpotlightModalProduct] = useState(null);

  useEffect(() => {
    loadMenu();
  }, [selectedOutlet]);

  const loadMenu = async () => {
    try {
      setLoading(true);
      const outletId = selectedOutlet?._id || '';
      const [catsRes, prodsRes] = await Promise.all([
        api.getCategories(),
        api.getProducts({ outletId }),
      ]);
      if (catsRes.success) {
        setCategories(catsRes.data);
        setSelectedCategory((prev) =>
          prev === 'all' || catsRes.data.some((c) => c._id === prev) ? prev : 'all'
        );
      }
      if (prodsRes.success) setProducts(prodsRes.data);
    } catch (err) {
      console.error('Failed to load menu:', err);
    } finally {
      setLoading(false);
    }
  };

  const featuredProduct = bestseller || products.find((p) => p.isBestseller) || products[0] || null;

  const filteredProducts = products.filter((p) => {
    if (vegOnly && !p.isVeg) return false;
    if (favoritesOnly && !isFavorite(p._id)) return false;

    const matchesCategory =
      selectedCategory === 'all' ||
      (p.category && (p.category._id === selectedCategory || p.category === selectedCategory));

    const matchesSearch =
      !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const activeCategoryObj = categories.find((c) => c._id === selectedCategory);
  const greetingName = user?.name ? user.name.split(' ')[0] : 'Foodie';
  const hasActiveFilter = vegOnly || favoritesOnly || selectedCategory !== 'all' || Boolean(searchTerm);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setVegOnly(false);
    setFavoritesOnly(false);
  };

  return (
    <div className="space-y-7 sm:space-y-10 pb-36 sm:pb-32">

      {/* 1. Greeting, "Good Food / Good Mood!" Hero & Frosted Pill Search */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 space-y-5 relative z-10">
        {/* Ambient warm spotlight glow */}
        <div className="absolute -top-10 right-4 w-56 h-56 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

        {/* Top Greeting + Outlet Chip Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm sm:text-base font-medium text-txt-secondary flex items-center gap-1.5">
            <span>Hi, {greetingName}</span>
            <span className="inline-block animate-pulse">👋</span>
          </p>

          {selectedOutlet ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-pill text-[11px] text-txt-secondary">
              <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_#FF7A1A] shrink-0" />
              <span className="truncate max-w-[150px] sm:max-w-[220px] font-semibold text-white">
                {selectedOutlet.name}
              </span>
              {selectedOutlet.distanceKm !== undefined && (
                <span className="text-accent-amber font-bold">({selectedOutlet.distanceKm} km)</span>
              )}
              <Link to="/outlets" className="text-accent-amber hover:text-white font-bold ml-0.5">
                Change
              </Link>
              {hasOutletLocation(selectedOutlet) && (
                <a
                  href={getGoogleMapsSearchUrl(selectedOutlet)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 text-txt-secondary hover:text-white border-l border-white/15 pl-2"
                >
                  <MapPin className="w-3 h-3 text-accent" />
                  <span>Map</span>
                </a>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={detectLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-pill text-xs font-semibold text-accent-amber hover:text-white transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-accent" />
              <span>{isLocating ? 'Locating kitchen...' : 'Auto-Detect Kitchen'}</span>
            </button>
          )}
        </div>

        {/* Hero Headline */}
        <div className="space-y-2">
          <h1 className="text-[34px] sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white font-heading leading-[1.08]">
            Good Food
            <br />
            Good <span className="text-accent-amber">Mood!</span>
          </h1>
          <p className="text-xs sm:text-sm text-txt-secondary max-w-xl leading-relaxed">
            Handcrafted Taiwanese bubble tea, slow-simmered tapioca pearls, and crispy street bites freshly prepared across Kolkata.
          </p>
        </div>

        {/* Frosted Glass Pill Search Bar with Integrated Filter Button */}
        <div className="space-y-2.5 max-w-2xl">
          <div className="glass-pill rounded-full h-12 sm:h-14 px-4 flex items-center gap-3 focus-within:border-accent/60 transition-colors">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-txt-secondary shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search your favorite food..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-txt-muted focus:outline-none min-w-0"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="p-1 rounded-full text-txt-muted hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              aria-label="Toggle menu filters"
              className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all shrink-0 ${
                showFilters || vegOnly || favoritesOnly
                  ? 'btn-flame text-white'
                  : 'bg-white/[0.06] hover:bg-white/[0.12] text-txt-secondary hover:text-white border border-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Expandable Quick Filter Pills */}
          {(showFilters || vegOnly || favoritesOnly) && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  vegOnly ? 'pill-opt-active' : 'pill-opt'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-success" />
                <span>Veg Only</span>
              </button>

              <button
                type="button"
                onClick={() => setFavoritesOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  favoritesOnly ? 'pill-opt-active' : 'pill-opt'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-white text-white' : 'text-[#FF5545]'}`} />
                <span>Favorites ({favorites.length})</span>
              </button>

              {selectedOutlet?.phone && (
                <a
                  href={`tel:${selectedOutlet.phone}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold pill-opt"
                >
                  <Phone className="w-3.5 h-3.5 text-accent-amber" />
                  <span>Call Kitchen</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* 2. Category Squircle Tiles */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </section>

      {/* 3. Featured Promo / Spotlight Banner Card ("Limited Time Offer" Card in Reference) */}
      <section id="offers" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {bestsellerLoading && loading ? (
          <div className="glass-card rounded-[26px] p-5 sm:p-8 h-48 sm:h-56 animate-pulse flex items-center justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="h-4 w-32 rounded-full bg-white/10" />
              <div className="h-7 w-48 rounded-xl bg-white/10" />
              <div className="h-10 w-32 rounded-full bg-white/10" />
            </div>
            <div className="w-36 sm:w-52 h-36 sm:h-44 rounded-2xl bg-white/10 shrink-0" />
          </div>
        ) : featuredProduct ? (
          <div className="glass-card rounded-[26px] p-5 sm:p-8 lg:p-10 relative overflow-hidden">
            {/* Warm radial spotlight behind featured food image */}
            <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-accent/25 blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 -bottom-16 w-52 h-52 rounded-full bg-accent-amber/10 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-12 gap-4 sm:gap-8 items-center relative z-10">
              {/* Left Promo Copy */}
              <div className="col-span-7 sm:col-span-7 space-y-2.5 sm:space-y-4">
                <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-txt-secondary">
                  <Flame className="w-3.5 h-3.5 text-accent fill-accent shrink-0" />
                  <span>
                    {featuredProduct.recentOrderCount > 0
                      ? 'Kitchen Bestseller'
                      : 'Limited Time Spotlight'}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading leading-tight line-clamp-2">
                    {featuredProduct.name}
                  </h2>
                  <p className="text-base sm:text-2xl font-bold text-accent-amber font-heading mt-0.5">
                    {featuredProduct.category?.name || 'Signature Special'}
                  </p>
                </div>

                {featuredProduct.description && (
                  <p className="hidden sm:block text-xs sm:text-sm text-txt-secondary max-w-md line-clamp-2 leading-relaxed">
                    {featuredProduct.description}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSpotlightModalProduct(featuredProduct)}
                    className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-full btn-flame text-xs sm:text-sm font-bold"
                  >
                    Order Now
                  </button>

                  <Link
                    to="/outlets"
                    className="hidden md:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full glass-pill text-xs font-semibold text-txt-secondary hover:text-white transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    <span>Choose Kitchen</span>
                  </Link>
                </div>
              </div>

              {/* Right Featured Food Visual + Floating Circular Dark Glass Badge */}
              <div className="col-span-5 sm:col-span-5 relative flex items-center justify-end">
                {/* Circular Dark Frosted Badge (matches "20% OFF" circle in reference) */}
                <div className="absolute -left-3 sm:left-2 top-1/2 -translate-y-1/2 z-20 w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-[#1C1815]/90 backdrop-blur-md border border-white/15 shadow-xl flex flex-col items-center justify-center text-center p-1">
                  <span className="text-xs sm:text-base font-extrabold text-white leading-none">
                    ₹{featuredProduct.price}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold text-accent-amber uppercase tracking-wider mt-0.5">
                    Fresh
                  </span>
                </div>

                <div
                  onClick={() => setSpotlightModalProduct(featuredProduct)}
                  className="w-36 h-36 sm:w-56 sm:h-52 lg:w-64 lg:h-56 rounded-[22px] overflow-hidden border border-white/12 shadow-2xl cursor-pointer group bg-[#241E1A]"
                >
                  <SafeImage
                    src={featuredProduct.imageUrl || featuredProduct.image}
                    alt={featuredProduct.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="eager"
                    iconClassName="w-12 h-12 text-accent-amber/70"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* 4. "Popular Now" + "View All" Menu Catalog Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10" id="menu">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white font-heading tracking-tight">
              {favoritesOnly
                ? 'Your Favorites'
                : activeCategoryObj
                ? activeCategoryObj.name
                : 'Popular Now'}
            </h2>
          </div>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs sm:text-sm font-semibold text-accent-amber hover:text-white transition-colors"
            >
              View All
            </button>
          ) : (
            <span className="text-xs sm:text-sm font-medium text-txt-secondary">
              {filteredProducts.length} items
            </span>
          )}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="glass-card rounded-[22px] overflow-hidden p-3 space-y-3 animate-pulse"
              >
                <div className="h-36 sm:h-44 w-full rounded-[16px] bg-white/[0.06]" />
                <div className="space-y-2 px-1">
                  <div className="h-4 bg-white/[0.08] rounded w-3/4" />
                  <div className="h-3 bg-white/[0.05] rounded w-1/2" />
                </div>
                <div className="flex items-center justify-between px-1 pt-1">
                  <div className="h-5 bg-white/[0.08] rounded w-14" />
                  <div className="w-8 h-8 rounded-full bg-white/[0.08]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-14 glass-card rounded-[24px] p-6 space-y-3">
            <CupSoda className="w-9 h-9 mx-auto text-accent-amber/80" />
            <h3 className="font-bold text-white text-sm sm:text-base font-heading">
              No matching items found
            </h3>
            <p className="text-xs text-txt-muted max-w-sm mx-auto">
              Try switching categories or clearing your active search and filters.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-5 py-2 rounded-full btn-flame text-xs font-bold"
              >
                Show Full Menu
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Kitchen Service Highlights Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="glass-card p-4 rounded-[22px] flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-accent/15 text-accent flex items-center justify-center shrink-0 border border-accent/30">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-white font-heading">Made Fresh to Order</div>
              <div className="text-[11px] text-txt-muted">Prepared warm upon confirmation</div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-[22px] flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-accent/15 text-accent flex items-center justify-center shrink-0 border border-accent/30">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-white font-heading">WhatsApp & Phone Receipt</div>
              <div className="text-[11px] text-txt-muted">Direct instant ticket to your kitchen</div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-[22px] flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-accent/15 text-accent flex items-center justify-center shrink-0 border border-accent/30">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-white font-heading">Dine-In & Self Takeaway</div>
              <div className="text-[11px] text-txt-muted">Enjoy in-store or quick pickup</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Brand Craft Story Section */}
      <section id="story" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-2 scroll-mt-24">
        <div className="glass-card rounded-[28px] p-6 sm:p-10 grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-spicy text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              <span>Crafted in Kolkata</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-heading leading-tight">
              Slow-simmered pearls, <span className="text-accent-amber">crisp street bites.</span>
            </h2>
            <p className="text-xs sm:text-sm text-txt-secondary leading-relaxed">
              Every cup and snack is customized to your exact mood — choose your sweetness, dial in your ice level, toggle your favorite add-ons, and pick up fresh from your nearest branch.
            </p>
            <Link
              to="/outlets"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-accent-amber hover:text-white transition-colors pt-1"
            >
              <span>Explore Kitchen Branches</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 h-52 sm:h-64">
            <div className="rounded-[20px] overflow-hidden border border-white/10 bg-[#241E1A]">
              <SafeImage
                src={products[0]?.imageUrl || products[0]?.image}
                alt={products[0]?.name || 'Dream Bubbles signature drink'}
                className="w-full h-full object-cover"
                iconClassName="w-10 h-10 text-accent-amber/70"
              />
            </div>
            <div className="rounded-[20px] overflow-hidden border border-white/10 bg-[#241E1A]">
              <SafeImage
                src={products[1]?.imageUrl || products[1]?.image}
                alt={products[1]?.name || 'Dream Bubbles street bites'}
                className="w-full h-full object-cover"
                iconClassName="w-10 h-10 text-accent-amber/70"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Desktop Floating Frosted Bottom Quick Bar */}
      {selectedOutlet && cartCount > 0 && (
        <div className="hidden sm:block fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-md px-4">
          <div className="glass-dock p-2.5 pl-4 rounded-full flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate font-heading text-white">{selectedOutlet.name}</div>
              <div className="text-[10px] text-txt-secondary">{cartCount} item(s) ready to order</div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-5 py-2 rounded-full btn-flame text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <span>View Cart</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Spotlight Featured Product Customize Modal */}
      {spotlightModalProduct && (
        <ProductCustomizeModal
          product={spotlightModalProduct}
          onClose={() => setSpotlightModalProduct(null)}
        />
      )}
    </div>
  );
}
