import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Search,
  Clock,
  CupSoda,
  ChevronRight,
  RefreshCw,
  Utensils,
  MessageSquare,
  Star,
  Sparkles,
} from 'lucide-react';
import { useOutlet } from '../context/OutletContext';
import { useCart } from '../context/CartContext';
import api from '../api/apiClient';
import ProductCard from '../components/customer/ProductCard';
import CategoryFilter from '../components/customer/CategoryFilter';
import SafeImage from '../components/common/SafeImage';
import { useBestsellerProduct } from '../hooks/useBestsellerProduct';
import { hasOutletLocation, getGoogleMapsSearchUrl } from '../utils/outletLinks';

export default function CustomerHome() {
  const { selectedOutlet, detectLocation, isLocating } = useOutlet();
  const { setIsCartOpen, cartCount } = useCart();
  const { bestseller, loading: bestsellerLoading } = useBestsellerProduct();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);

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

  const filteredProducts = products.filter((p) => {
    if (vegOnly && !p.isVeg) return false;

    const matchesCategory =
      selectedCategory === 'all' ||
      (p.category && (p.category._id === selectedCategory || p.category === selectedCategory));

    const matchesSearch =
      !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 sm:space-y-12 pb-36 sm:pb-40">

      {/* Hero Banner Section - Constrained to max-w-6xl with 2-Column Responsive Layout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        <div className="bg-[#14295A] text-[#FBF7EF] rounded-card p-6 sm:p-10 lg:p-12 border border-[#1F3D7A] shadow-card relative z-10 overflow-hidden">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

            {/* Left Column: Headlines, Highlights & Order Actions (col-span-7) */}
            <div className="lg:col-span-7 space-y-4">

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#14295A]/90 text-[11px] font-semibold text-[#E8CF8F] border border-[#C9A24A]">
                <span>Freshly Brewed Taiwanese Chicken Items & Street Bites</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-bold tracking-tight text-[#FBF7EF] font-heading leading-tight">
                Handcrafted <span className="text-[#E8CF8F]">Bubble Tea</span> & Gourmet Indian Street Snacks
              </h1>

              <p className="text-[#DCE4F3] text-sm sm:text-base leading-relaxed">
                Slow-simmered brown sugar pearls, ceremonial matcha, and crispy street bites. Order directly from your nearest Kolkata kitchen with custom sweetness and ice.
              </p>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Link
                  to="/outlets"
                  className="px-4 py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs sm:text-sm transition-colors flex items-center gap-2 shadow-xs"
                >
                  <MapPin className="w-4 h-4 text-[#14295A]" />
                  <span>Select Kitchen Outlet</span>
                </Link>

                {selectedOutlet?.phone ? (
                  <a
                    href={`tel:${selectedOutlet.phone}`}
                    className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#C9A24A]/10 text-[#C9A24A] hover:text-[#E8CF8F] hover:border-[#E8CF8F] font-semibold text-xs sm:text-sm flex items-center gap-2 border border-[#C9A24A] transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Kitchen ({selectedOutlet.phone})</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={detectLocation}
                    disabled={isLocating}
                    className="px-4 py-2.5 rounded-lg bg-transparent hover:bg-[#C9A24A]/10 text-[#C9A24A] hover:text-[#E8CF8F] hover:border-[#E8CF8F] font-semibold text-xs sm:text-sm flex items-center gap-2 border border-[#C9A24A] transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{isLocating ? 'Detecting coordinates...' : 'Auto-Detect Outlet'}</span>
                  </button>
                )}
              </div>

              {/* Current Selected Outlet Indicator */}
              {selectedOutlet && (
                <div className="pt-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1F3D7A]/80 border border-[#3A5BA0] text-xs text-[#DCE4F3]">
                    <span className="w-2 h-2 rounded-full bg-[#C9A24A] shrink-0" />
                    <span>Ordering from:</span>
                    <strong className="text-[#FBF7EF] font-semibold">{selectedOutlet.name}</strong>
                    {selectedOutlet.distanceKm !== undefined && (
                      <span className="text-[#E8CF8F] font-medium">
                        ({selectedOutlet.distanceKm} km away)
                      </span>
                    )}
                    <Link to="/outlets" className="text-[#E8CF8F] hover:underline font-semibold ml-1">
                      Change
                    </Link>
                    {hasOutletLocation(selectedOutlet) && (
                      <a
                        href={getGoogleMapsSearchUrl(selectedOutlet)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#E8CF8F] hover:text-[#C9A24A] font-semibold ml-1 border-l border-[#3A5BA0] pl-2"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Get directions</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Hero Visual Showcase (col-span-5) */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
              {/* Subtle ambient light glows */}
              <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-[#C9A24A]/15 blur-2xl pointer-events-none" />
              <div className="absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-[#E8CF8F]/10 blur-2xl pointer-events-none" />

              {/* Showcase Card - Solid Beige-50 Surface */}
              {bestsellerLoading ? (
                <div className="relative w-full max-w-sm bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-2xl p-4 sm:p-5 space-y-3.5 z-10 animate-pulse">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-6 w-20 rounded-md bg-[#E2D3B8]" />
                    <div className="h-6 w-24 rounded-md bg-[#E2D3B8]" />
                  </div>
                  <div className="h-44 sm:h-48 w-full rounded-lg bg-[#E2D3B8]/60" />
                  <div className="space-y-2">
                    <div className="h-4 w-3/4 rounded bg-[#E2D3B8]" />
                    <div className="h-3 w-full rounded bg-[#E2D3B8]/70" />
                    <div className="h-3 w-4/5 rounded bg-[#E2D3B8]/50" />
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E2D3B8]">
                    <div className="h-6 w-24 rounded bg-[#E2D3B8]/70" />
                    <div className="h-6 w-24 rounded bg-[#E2D3B8]/70" />
                  </div>
                </div>
              ) : bestseller ? (
                <div className="relative w-full max-w-sm bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-2xl p-4 sm:p-5 space-y-3.5 z-10">
                  {/* Header with Bestseller Pill and Real 30-Day Order Count */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#C9A24A] text-[#14295A] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      {bestseller.recentOrderCount > 0 || bestseller.isBestseller
                        ? 'Bestseller'
                        : bestseller.category?.name || 'Featured'}
                    </span>
                    {bestseller.recentOrderCount > 0 && (
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#14295A] text-[#E8CF8F] text-xs font-bold border border-[#C9A24A]">
                        <Star className="w-3.5 h-3.5 fill-[#C9A24A] text-[#C9A24A]" />
                        <span>Ordered {bestseller.recentOrderCount}×</span>
                      </div>
                    )}
                  </div>

                  {/* Drink Image with Floating Info Overlay */}
                  <div className="relative h-44 sm:h-48 w-full rounded-lg overflow-hidden bg-[#F3EADB] border border-[#E2D3B8]">
                    <SafeImage
                      src={bestseller.imageUrl || bestseller.image}
                      alt={bestseller.name}
                      className="w-full h-full object-cover"
                      loading="eager"
                      iconClassName="w-12 h-12 text-[#9C7A2E]/75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14295A]/70 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px]">
                      {(bestseller.calories || bestseller.category?.name) && (
                        <span className="bg-[#14295A]/85 backdrop-blur-xs px-2.5 py-1 rounded text-[#E8CF8F] font-semibold border border-[#C9A24A]/40 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#E8CF8F]" />
                          <span>{bestseller.calories || bestseller.category?.name}</span>
                        </span>
                      )}
                      <span className="ml-auto bg-[#14295A]/85 backdrop-blur-xs px-2.5 py-1 rounded text-[#FBF7EF] font-bold">
                        ₹{bestseller.price}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#14295A] font-heading leading-snug">
                      {bestseller.name}
                    </h3>
                    {bestseller.description && (
                      <p className="text-xs text-[#3A5BA0] leading-relaxed mt-0.5 line-clamp-2">
                        {bestseller.description}
                      </p>
                    )}
                  </div>

                  {/* Feature Tags (first 2 tags, omitted when empty) */}
                  {Array.isArray(bestseller.tags) && bestseller.tags.filter(Boolean).length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E2D3B8] text-[11px]">
                      {bestseller.tags
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((tag, idx) => (
                          <div
                            key={tag}
                            className="flex items-center gap-1 bg-[#F3EADB] px-2 py-1 rounded text-[#9C7A2E] font-medium"
                          >
                            {idx === 0 ? (
                              <Sparkles className="w-3 h-3 text-[#9C7A2E]" />
                            ) : (
                              <CupSoda className="w-3 h-3 text-[#9C7A2E]" />
                            )}
                            <span>{tag}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative w-full max-w-sm bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-2xl p-6 text-center space-y-3 z-10">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-[#F3EADB] border border-[#E2D3B8] flex items-center justify-center">
                    <CupSoda className="w-6 h-6 text-[#9C7A2E]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm sm:text-base text-[#14295A] font-heading">
                      Kitchen Spotlight Unavailable
                    </h3>
                    <p className="text-xs text-[#3A5BA0] leading-relaxed">
                      No in-stock featured items found for this kitchen right now. Browse the menu below or switch outlets.
                    </p>
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>
      </section>

      {/* Operational Highlights Strip - Solid Beige-50 Surfaces */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F3EADB] text-[#14295A] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-[#9C7A2E]" />
            </div>
            <div>
              <div className="font-bold text-xs text-[#14295A] font-heading">15–25 Mins Average Prep</div>
              <div className="text-[11px] text-[#3A5BA0]">Freshly made upon order confirmation</div>
            </div>
          </div>

          <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F3EADB] text-[#14295A] flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-[#9C7A2E]" />
            </div>
            <div>
              <div className="font-bold text-xs text-[#14295A] font-heading">WhatsApp & Phone Ordering</div>
              <div className="text-[11px] text-[#3A5BA0]">Instant direct receipt to your barista</div>
            </div>
          </div>

          <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F3EADB] text-[#14295A] flex items-center justify-center shrink-0">
              <Utensils className="w-4 h-4 text-[#9C7A2E]" />
            </div>
            <div>
              <div className="font-bold text-xs text-[#14295A] font-heading">Artisan Dine-In & Self Takeaway</div>
              <div className="text-[11px] text-[#3A5BA0]">Enjoy in-store or grab quick pickup (No delivery)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu & Food Catalog */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 relative z-10" id="menu">

        {/* Section Header - Solid Beige-50 */}
        <div className="bg-[#FBF7EF] text-[#14295A] p-4 sm:p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
              Beverages & Food Menu
            </h2>
            <p className="text-xs text-[#3A5BA0] mt-0.5">
              Select any drink to configure sweetness level and ice preference.
            </p>
          </div>

          {/* Search & Veg Filter */}
          <div className="flex items-center gap-2">
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-[#8FA6D1] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search menu..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-1 focus:ring-[#C9A24A] focus:outline-none"
              />
            </div>

            {/* Veg toggle */}
            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${vegOnly
                ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]'
                : 'bg-white text-[#14295A] border-[#E2D3B8] hover:bg-[#F3EADB]'
                }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#3F7D5C]" />
              <span>Veg Only</span>
            </button>
          </div>
        </div>

        {/* Category Horizontal Filter */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Products Grid: 4-Card Shimmer Skeleton while loading, Empty State, or Product Cards */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-[#FBF7EF] rounded-card border border-[#E2D3B8] overflow-hidden shadow-card flex flex-col justify-between animate-pulse"
              >
                <div>
                  {/* Shimmer Image */}
                  <div className="h-40 sm:h-44 w-full bg-[#E2D3B8]/60" />
                  <div className="p-3 sm:p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="h-4 bg-[#E2D3B8] rounded w-2/3" />
                      <div className="h-3 bg-[#E2D3B8] rounded w-8" />
                    </div>
                    <div className="h-3 bg-[#E2D3B8]/70 rounded w-full" />
                    <div className="h-3 bg-[#E2D3B8]/50 rounded w-4/5" />
                  </div>
                </div>
                <div className="p-3 sm:p-4 pt-0 flex items-center justify-between gap-2 border-t border-[#E2D3B8]/40 mt-3">
                  <div className="h-5 bg-[#E2D3B8] rounded w-12" />
                  <div className="h-8 bg-[#E2D3B8] rounded-lg w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] p-6 space-y-2 shadow-card">
            <CupSoda className="w-8 h-8 mx-auto text-[#8FA6D1]" />
            <h3 className="font-bold text-[#14295A] text-sm font-heading">No items found</h3>
            <p className="text-xs text-[#3A5BA0]">
              Try switching category or clearing the search filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

      </section>

      {/* Floating Bottom Quick Bar on Tablet/Desktop */}
      {selectedOutlet && (
        <div className="hidden sm:block fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-md px-4">
          <div className="bg-[#14295A] text-[#FBF7EF] p-3 rounded-card shadow-card border border-[#1F3D7A] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate font-heading">{selectedOutlet.name}</div>
              <div className="text-[10px] text-[#DCE4F3]">Direct order dispatch active</div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`tel:${selectedOutlet.phone}`}
                className="px-2.5 py-1.5 rounded-lg bg-transparent hover:bg-[#C9A24A]/10 text-[#C9A24A] hover:text-[#E8CF8F] hover:border-[#E8CF8F] font-semibold text-xs flex items-center gap-1 border border-[#C9A24A] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <span>Cart ({cartCount})</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#14295A]" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}