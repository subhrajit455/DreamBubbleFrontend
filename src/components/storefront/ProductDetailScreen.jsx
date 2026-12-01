import React, { useState, useEffect } from 'react';
import { ChevronLeft, Heart, Star, LayoutGrid } from 'lucide-react';
import { formatPrice } from '../../data/menu';
import ChickenFireVideo, { EmberParticles } from './ChickenFireVideo';
import { SegmentedControl, Toggle, QuantityStepper } from './GlassPrimitives';

export default function ProductDetailScreen({
  item,
  isOpen,
  isFavorite,
  onToggleFavorite,
  onClose,
  onAddToCart,
}) {
  const [sizeId, setSizeId] = useState('regular');
  const [selectedAddOns, setSelectedAddOns] = useState(['cheese', 'bacon']);
  const [quantity, setQuantity] = useState(1);
  const [heartPop, setHeartPop] = useState(false);

  // Reset selections cleanly when switching item
  useEffect(() => {
    if (!item) return;
    setSizeId(item.sizes?.[0]?.id || 'regular');
    const defaults = (item.addOns || [])
      .filter((a, idx) => idx === 0 || idx === 2)
      .map((a) => a.id);
    setSelectedAddOns(defaults);
    setQuantity(1);
  }, [item?.id]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const isChickenItem =
    item.category === 'Chicken' || item.name.toLowerCase().includes('chicken');

  const activeSize =
    (item.sizes || []).find((s) => s.id === sizeId) || { id: 'regular', label: 'Regular', priceDelta: 0 };

  const addOnExtra = (item.addOns || [])
    .filter((a) => selectedAddOns.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);

  const unitPrice = item.price + activeSize.priceDelta + addOnExtra;
  const totalPrice = unitPrice * quantity;

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleHeart = () => {
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 260);
    onToggleFavorite(item.id);
  };

  const handleAdd = () => {
    const chosenLabels = (item.addOns || [])
      .filter((a) => selectedAddOns.includes(a.id))
      .map((a) => a.label);
    onAddToCart({
      item,
      size: activeSize.label,
      addOns: chosenLabels,
      unitPrice,
      quantity,
    });
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${item.name}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[440px] h-[94dvh] sm:h-auto sm:max-h-[90vh] bg-[#120E0B] rounded-t-[32px] sm:rounded-[32px] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden animate-scale-in"
      >
        {/* 1. Large Hero Food Image with Fire Embers & Chicken-in-Fire Backdrop */}
        <div className="relative h-60 sm:h-64 w-full shrink-0 overflow-hidden bg-gradient-to-b from-[#4C2914] via-[#26160D] to-[#120D0A]">
          {isChickenItem && (
            <ChickenFireVideo
              className="absolute inset-0 opacity-50"
              videoClassName="w-full h-full object-cover"
              showEmbers={false}
            />
          )}

          <img
            src={item.image}
            alt={item.name}
            className="relative z-10 w-full h-full object-cover"
          />

          {/* Subtle Ember Particles over Detail Hero */}
          <EmberParticles count={24} className="z-20" />

          <div
            aria-hidden="true"
            className="absolute inset-0 z-20 bg-gradient-to-t from-[#120E0B] via-transparent to-black/30 pointer-events-none"
          />

          {/* Top Floating Glass Back & Heart Buttons */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to menu"
            className="absolute top-4 left-4 z-30 w-10 h-10 rounded-full db-glass-btn flex items-center justify-center text-white"
          >
            <ChevronLeft strokeWidth={2} className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleHeart}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full db-glass-btn flex items-center justify-center"
          >
            <Heart
              strokeWidth={1.75}
              className={`w-4 h-4 ${heartPop ? 'animate-heart-pop' : ''} ${
                isFavorite ? 'fill-[#FF4D3D] text-[#FF4D3D]' : 'text-white/90'
              }`}
            />
          </button>
        </div>

        {/* 2. Overlapping Glass Bottom Sheet */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar -mt-8 relative z-30 px-3 pb-2">
          <div className="db-glass-sheet rounded-[26px] p-4 sm:p-5 space-y-3.5">
            {/* Badge + Grid Icon Row */}
            <div className="flex items-center justify-between gap-2">
              {item.badge ? (
                <span className="db-badge-spicy text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              ) : (
                <span className="bg-white/10 border border-white/15 text-white/80 text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                  {item.category}
                </span>
              )}
              <LayoutGrid strokeWidth={1.75} className="w-4 h-4 text-white/60" aria-hidden="true" />
            </div>

            {/* Title + Rating & Price */}
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-white leading-snug">
                {item.name}
              </h2>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3.5 h-3.5 fill-[#FF9A1F] text-[#FF9A1F]" />
                  <span className="font-bold text-white">{item.rating}</span>
                  <span className="text-white/55">({item.reviewCount})</span>
                </div>
                <span className="text-lg font-extrabold text-[#FF9A1F] tabular-nums">
                  {formatPrice(unitPrice)}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-white/70 leading-relaxed">
              {item.description}
            </p>

            {/* Customize Section */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <h3 className="text-xs font-bold text-white">Customize</h3>

              {/* Size Segmented Control */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-white/75 font-medium shrink-0">Size</span>
                <SegmentedControl
                  label="Select size"
                  options={item.sizes || []}
                  value={sizeId}
                  onChange={setSizeId}
                />
              </div>

              {/* Add-On Toggles */}
              <div className="space-y-0.5">
                {(item.addOns || []).map((addon) => (
                  <Toggle
                    key={addon.id}
                    id={`addon-${item.id}-${addon.id}`}
                    label={addon.label}
                    priceLabel={`+${formatPrice(addon.price)}`}
                    checked={selectedAddOns.includes(addon.id)}
                    onChange={() => toggleAddOn(addon.id)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Sticky Bottom Bar: Quantity Stepper + Wide Orange "Add to Cart  $X.XX" */}
        <div className="px-3 pb-3 pt-1 shrink-0 z-30">
          <div className="db-glass-strong rounded-[26px] p-2.5 flex items-center justify-between gap-3">
            <div className="pl-1">
              <QuantityStepper
                value={quantity}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                onIncrement={() => setQuantity((q) => q + 1)}
              />
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 py-3 px-5 rounded-full db-orange-btn text-xs sm:text-sm font-bold flex items-center justify-between gap-2"
            >
              <span>Add to Cart</span>
              <span className="font-extrabold tabular-nums">{formatPrice(totalPrice)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
