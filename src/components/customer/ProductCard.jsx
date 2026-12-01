import React, { useState, useMemo } from 'react';
import {
  Plus,
  Minus,
  Check,
  AlertCircle,
  ChevronLeft,
  Heart,
  Star,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import SafeImage from '../common/SafeImage';

function getAddonOptions(product) {
  const hay = `${product?.name || ''} ${product?.category?.name || ''} ${(product?.tags || []).join(' ')}`.toLowerCase();
  const isFoodItem =
    hay.includes('burger') ||
    hay.includes('chicken') ||
    hay.includes('fries') ||
    hay.includes('pizza') ||
    hay.includes('snack') ||
    hay.includes('bite') ||
    hay.includes('wing') ||
    hay.includes('momo') ||
    hay.includes('sandwich');

  if (isFoodItem) {
    return [
      { id: 'cheese', label: 'Add Cheese', shortLabel: 'Cheese', price: 25 },
      { id: 'spicy', label: 'Extra Spicy Seasoning', shortLabel: 'Extra Spicy', price: 15 },
      { id: 'dip', label: 'Signature Dip Sauce', shortLabel: 'Dip Sauce', price: 20 },
    ];
  }

  return [
    { id: 'pearls', label: 'Extra Tapioca Pearls', shortLabel: 'Extra Pearls', price: 25 },
    { id: 'foam', label: 'Cream Cheese Foam', shortLabel: 'Cheese Foam', price: 30 },
    { id: 'jelly', label: 'Coconut / Popping Boba', shortLabel: 'Popping Boba', price: 25 },
  ];
}

function getPrimaryBadge(product) {
  const tags = Array.isArray(product?.tags) ? product.tags.filter(Boolean) : [];
  const spicyTag = tags.find((t) => t.toLowerCase().includes('spicy'));
  if (spicyTag || (product?.name || '').toLowerCase().includes('spicy')) return 'Spicy';
  if (product?.isBestseller) return 'Popular';
  if (tags.length > 0) return tags[0];
  return null;
}

export function ProductCustomizeModal({ product, onClose, onConfirmAdded }) {
  const { addToCart, isFavorite, toggleFavorite } = useCart();

  const sweetnessOptions =
    Array.isArray(product?.sweetnessLevels) && product.sweetnessLevels.length > 0
      ? product.sweetnessLevels
      : ['0%', '30%', '50%', '70%', '100%'];

  const iceOptions =
    Array.isArray(product?.iceLevels) && product.iceLevels.length > 0
      ? product.iceLevels
      : ['No Ice', 'Less Ice', 'Regular Ice'];

  const addonOptions = useMemo(() => getAddonOptions(product), [product]);

  const [sweetness, setSweetness] = useState(
    sweetnessOptions.includes('70%') ? '70%' : sweetnessOptions[0]
  );
  const [ice, setIce] = useState(
    iceOptions.includes('Less Ice') ? 'Less Ice' : iceOptions[0]
  );
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const fav = isFavorite(product._id);
  const badgeText = getPrimaryBadge(product) || product.category?.name || 'Signature';

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addonExtra = addonOptions
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const unitPrice = Number(product.price) + addonExtra;
  const totalPrice = unitPrice * quantity;

  const handleConfirm = () => {
    const chosenLabels = addonOptions
      .filter((a) => selectedAddons.includes(a.id))
      .map((a) => a.shortLabel);

    addToCart(product, {
      sweetness,
      ice,
      quantity,
      addons: chosenLabels,
      addonExtra,
    });
    if (onConfirmAdded) onConfirmAdded();
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[430px] bg-[#161311] text-txt-primary rounded-t-[32px] sm:rounded-[32px] border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.85)] max-h-[92vh] flex flex-col overflow-hidden animate-scale-in"
      >
        {/* 1. Top Hero Food Showcase with Warm Ember Spotlight */}
        <div className="relative h-56 sm:h-64 w-full shrink-0 overflow-hidden bg-gradient-to-b from-[#442513] via-[#261912] to-[#161311]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,130,38,0.35),transparent_68%)] pointer-events-none" />

          <SafeImage
            src={product.imageUrl || product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="eager"
            iconClassName="w-14 h-14 text-accent-amber/80"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#161311] via-transparent to-black/25 pointer-events-none" />

          {/* Floating Circular Back Button (Top-Left) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization"
            className="absolute top-4 left-4 w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Floating Circular Heart Favorite Button (Top-Right) */}
          <button
            type="button"
            onClick={() => toggleFavorite(product._id)}
            aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
            className="absolute top-4 right-4 w-10 h-10 rounded-full glass-icon-btn flex items-center justify-center"
          >
            <Heart
              className={`w-4 h-4 transition-transform active:scale-125 ${
                fav ? 'fill-[#FF4D3D] text-[#FF4D3D]' : 'text-white/90'
              }`}
            />
          </button>
        </div>

        {/* 2. Overlapping Frosted Glass Info & Customize Card */}
        <div className="flex-1 overflow-y-auto no-scrollbar -mt-8 relative z-10 px-3 pb-2">
          <div className="glass-card rounded-[26px] p-4 sm:p-5 space-y-4">
            {/* Badge + Veg Indicator Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full badge-spicy text-[11px] font-bold tracking-wide">
                {badgeText}
              </span>

              <div className="flex items-center gap-2">
                {product.calories && (
                  <span className="text-[11px] text-txt-muted font-medium">
                    {product.calories}
                  </span>
                )}
                <span
                  className={`w-5 h-5 rounded-md bg-black/40 border flex items-center justify-center ${
                    product.isVeg ? 'border-success/70' : 'border-accent/70'
                  }`}
                  title={product.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      product.isVeg ? 'bg-success' : 'bg-accent'
                    }`}
                  />
                </span>
              </div>
            </div>

            {/* Product Title + Rating & Golden Price */}
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-extrabold text-white font-heading leading-snug">
                {product.name}
              </h3>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <Star className="w-3.5 h-3.5 fill-accent-amber text-accent-amber" />
                  <span className="font-bold text-white">4.8</span>
                  <span className="text-txt-muted">
                    ({product.prepTimeMinutes ? `${product.prepTimeMinutes} min prep` : 'Freshly made'})
                  </span>
                </div>

                <span className="text-base sm:text-lg font-extrabold text-accent-amber font-heading">
                  ₹ {unitPrice}
                </span>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-xs text-txt-secondary leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Customize Section */}
            <div className="pt-3 border-t border-white/10 space-y-3.5">
              <h4 className="text-sm font-bold text-white font-heading">Customize</h4>

              {/* Sweetness Pill Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-txt-secondary shrink-0">
                  Sweetness
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {sweetnessOptions.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSweetness(lvl)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold ${
                        sweetness === lvl ? 'pill-opt-active font-bold' : 'pill-opt'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ice Preference Pill Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-txt-secondary shrink-0">
                  Ice
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {iceOptions.map((lvl) => {
                    const shortIce = lvl.replace(' Ice', '');
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setIce(lvl)}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold ${
                          ice === lvl ? 'pill-opt-active font-bold' : 'pill-opt'
                        }`}
                      >
                        {shortIce}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Glowing Orange Add-On Toggle Switches */}
              <div className="space-y-2.5 pt-1">
                {addonOptions.map((addon) => {
                  const active = selectedAddons.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => toggleAddon(addon.id)}
                      className="flex items-center justify-between gap-3 py-0.5 cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-txt-primary font-medium group-hover:text-white transition-colors">
                          {addon.label}
                        </span>
                        <span className="text-[11px] text-txt-muted">
                          +₹{addon.price}
                        </span>
                      </div>

                      {/* iOS-Style Glowing Orange Toggle Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAddon(addon.id);
                        }}
                        className={`relative w-11 h-6 rounded-full transition-all duration-200 p-0.5 shrink-0 ${
                          active
                            ? 'bg-gradient-to-r from-[#FF9838] to-[#EA5E12] shadow-[0_0_14px_rgba(242,108,24,0.5)] border border-[#FFB570]/50'
                            : 'bg-white/[0.12] border border-white/15'
                        }`}
                      >
                        <span
                          className={`block w-4.5 h-4.5 w-[18px] h-[18px] rounded-full bg-white shadow-md transition-transform duration-200 ${
                            active ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bottom Floating Action Bar: Circular [- 1 +] + Full-Pill [Add to Cart | ₹ Total] */}
        <div className="px-3 pb-3 pt-1 shrink-0">
          <div className="glass-dock rounded-[26px] p-2.5 flex items-center justify-between gap-3">
            {/* Circular Quantity Stepper */}
            <div className="flex items-center gap-2.5 pl-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-9 h-9 rounded-full glass-icon-btn flex items-center justify-center text-white"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-extrabold text-sm sm:text-base text-white min-w-[18px] text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-9 h-9 rounded-full glass-icon-btn flex items-center justify-center text-white"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Full-Pill Glowing Orange Add to Cart CTA */}
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 py-3 px-5 rounded-full btn-flame text-xs sm:text-sm font-bold flex items-center justify-between gap-2"
            >
              <span>Add to Cart</span>
              <span className="font-extrabold">₹ {totalPrice}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductCard({ product }) {
  const { isFavorite, toggleFavorite } = useCart();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [addedAnim, setAddedAnim] = useState(false);

  const stockInfo = product.outletStock || { isOutOfStock: false, stockQuantity: 50 };
  const isOutOfStock = stockInfo.isOutOfStock || stockInfo.stockQuantity <= 0;
  const isLowStock = !isOutOfStock && stockInfo.stockQuantity <= 10;

  const fav = isFavorite(product._id);
  const badgeText = getPrimaryBadge(product);

  const handleOpenCustomizer = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    setShowCustomModal(true);
  };

  const handleToggleFav = (e) => {
    e.stopPropagation();
    toggleFavorite(product._id);
  };

  return (
    <>
      <div
        onClick={handleOpenCustomizer}
        className={`group glass-card glass-card-hover rounded-[22px] p-2.5 sm:p-3 flex flex-col justify-between cursor-pointer ${
          isOutOfStock ? 'opacity-60' : ''
        }`}
      >
        <div>
          {/* Product Image Container */}
          <div className="relative h-36 sm:h-44 w-full rounded-[16px] bg-[#241E1A] overflow-hidden">
            <SafeImage
              src={product.imageUrl || product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              iconClassName="w-10 h-10 text-accent-amber/70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

            {/* Top-Left Pill Badge ("Spicy" / "Popular" + Veg dot) */}
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              {badgeText && (
                <span className="badge-spicy text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {badgeText}
                </span>
              )}
              {product.isVeg && !badgeText && (
                <span
                  className="w-4 h-4 rounded bg-black/60 border border-success/80 flex items-center justify-center"
                  title="Vegetarian"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-success" />
                </span>
              )}
            </div>

            {/* Top-Right Heart Favorite Button (or Sold Out) */}
            {isOutOfStock ? (
              <div className="absolute top-2.5 right-2.5 bg-danger/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                Sold Out
              </div>
            ) : (
              <button
                type="button"
                onClick={handleToggleFav}
                aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/35 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-black/55 transition-all"
              >
                <Heart
                  className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                    fav ? 'fill-[#FF4D3D] text-[#FF4D3D]' : 'text-white/85'
                  }`}
                />
              </button>
            )}

            {/* Low Stock Pill */}
            {isLowStock && (
              <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-xs text-accent-amber text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 border border-accent/30">
                <AlertCircle className="w-3 h-3 text-accent" />
                <span>{stockInfo.stockQuantity} left</span>
              </div>
            )}
          </div>

          {/* Product Name & Subtitle */}
          <div className="pt-2.5 px-1 space-y-1">
            <h3 className="font-bold text-white font-heading text-xs sm:text-sm leading-snug line-clamp-2">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-[11px] text-txt-muted line-clamp-1 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Price + Circular Glowing Orange [+] Button */}
        <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
          <span className="font-extrabold text-sm sm:text-base text-white font-heading">
            ₹ {product.price}
          </span>

          <button
            type="button"
            onClick={handleOpenCustomizer}
            disabled={isOutOfStock}
            aria-label={isOutOfStock ? 'Unavailable' : `Customize ${product.name}`}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all shrink-0 ${
              isOutOfStock
                ? 'bg-white/10 text-txt-muted cursor-not-allowed'
                : addedAnim
                ? 'bg-success text-white shadow-[0_0_14px_rgba(34,197,94,0.5)]'
                : 'btn-flame text-white'
            }`}
          >
            {addedAnim ? (
              <Check className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Plus className="w-4 h-4 stroke-[2.5]" />
            )}
          </button>
        </div>
      </div>

      {/* Product Detail & Customize Modal (Reference Right Screen) */}
      {showCustomModal && (
        <ProductCustomizeModal
          product={product}
          onClose={() => setShowCustomModal(false)}
          onConfirmAdded={() => {
            setAddedAnim(true);
            setTimeout(() => setAddedAnim(false), 1500);
          }}
        />
      )}
    </>
  );
}
