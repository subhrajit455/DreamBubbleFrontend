import React, { useState } from 'react';
import { Plus, Check, AlertCircle, X, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import SafeImage from '../common/SafeImage';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [sweetness, setSweetness] = useState('70%');
  const [ice, setIce] = useState('Less Ice');
  const [quantity, setQuantity] = useState(1);
  const [addedAnim, setAddedAnim] = useState(false);

  const stockInfo = product.outletStock || { isOutOfStock: false, stockQuantity: 50 };
  const isOutOfStock = stockInfo.isOutOfStock || stockInfo.stockQuantity <= 0;
  const isLowStock = !isOutOfStock && stockInfo.stockQuantity <= 10;

  const handleOpenCustomizer = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    setShowCustomModal(true);
  };

  const confirmAddToCart = () => {
    addToCart(product, { sweetness, ice, quantity });
    setShowCustomModal(false);
    setAddedAnim(true);
    setTimeout(() => setAddedAnim(false), 1500);
  };

  return (
    <>
      <div
        onClick={handleOpenCustomizer}
        className={`group bg-glass text-ink rounded-card border border-[#E2D3B8] overflow-hidden shadow-card hover:border-[#C9A24A] transition-colors flex flex-col justify-between cursor-pointer ${
          isOutOfStock ? 'opacity-65' : ''
        } dark:bg-glass-dark`}
      >
        <div>
          {/* Product Image */}
          <div className="relative h-40 sm:h-44 w-full bg-[#F3EADB] overflow-hidden">
            <SafeImage
              src={product.imageUrl || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              loading="lazy"
              iconClassName="w-10 h-10 text-[#9C7A2E]/75"
            />

            {/* Badges on Top */}
            <div className="absolute top-2 left-2 flex items-center gap-1.5">
              {product.isVeg && (
                <span
                  className="w-4 h-4 rounded bg-white/95 border border-[#3F7D5C] flex items-center justify-center p-0.5 shadow-xs"
                  title="Vegetarian"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3F7D5C]" />
                </span>
              )}
              {product.isBestseller && (
                <span className="bg-[#C9A24A] text-[#14295A] text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shadow-xs">
                  Bestseller
                </span>
              )}
            </div>

            {/* Stock indicator badge */}
            {isOutOfStock ? (
              <div className="absolute top-2 right-2 bg-[#B5443A] text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-xs">
                Sold Out
              </div>
            ) : isLowStock ? (
              <div className="absolute top-2 right-2 bg-[#14295A] text-[#E8CF8F] text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1 shadow-xs border border-[#C9A24A]">
                <AlertCircle className="w-3 h-3 text-[#E8CF8F]" />
                <span>{stockInfo.stockQuantity} left</span>
              </div>
            ) : null}
          </div>

          {/* Product Content */}
          <div className="p-3.5 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-[#14295A] font-heading text-xs sm:text-sm leading-snug line-clamp-1">
                {product.name}
              </h3>
              <span className="font-bold text-xs sm:text-sm text-[#14295A] shrink-0 font-heading">
                ₹{product.price}
              </span>
            </div>

            <p className="text-[11px] text-[#3A5BA0] line-clamp-2 leading-relaxed">
              {product.description}
            </p>

            {product.calories && (
              <div className="text-[10px] text-[#8FA6D1] font-medium pt-0.5">
                {product.calories}
              </div>
            )}
          </div>
        </div>

        {/* Footer with Add Button - Primary Gold CTA */}
        <div className="p-3.5 pt-0">
          <button
            type="button"
            onClick={handleOpenCustomizer}
            disabled={isOutOfStock}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs ${
              isOutOfStock
                ? 'bg-[#F3EADB] text-[#8FA6D1] cursor-not-allowed'
                : addedAnim
                ? 'bg-[#3F7D5C] text-white'
                : 'bg-[#C9A24A] text-[#14295A] hover:bg-[#E8CF8F]'
            }`}
          >
            {isOutOfStock ? (
              <span>Unavailable</span>
            ) : addedAnim ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Customize & Add</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Drink Customization Modal - Solid Beige-50 Surface */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#14295A]/70 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-[#FBF7EF] text-[#14295A] w-full sm:max-w-md rounded-t-card sm:rounded-card p-5 shadow-card border border-[#E2D3B8] max-h-[90vh] overflow-y-auto space-y-4">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#E2D3B8] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F3EADB] border border-[#E2D3B8] shrink-0">
                  <SafeImage
                    src={product.imageUrl || product.image}
                    alt={product.name}
                    className="w-12 h-12 object-cover"
                    iconClassName="w-5 h-5 text-[#9C7A2E]/75"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#14295A] font-heading">{product.name}</h3>
                  <div className="text-xs font-bold text-[#9C7A2E]">₹{product.price}</div>
                </div>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="p-1 rounded-lg text-[#3A5BA0] hover:text-[#14295A] hover:bg-[#F3EADB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customization Options: Sweetness */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#14295A]">
                Sweetness Level
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {['0%', '30%', '50%', '70%', '100%'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSweetness(lvl)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      sweetness === lvl
                        ? 'border-[#C9A24A] bg-[#C9A24A] text-[#14295A] font-bold'
                        : 'border-[#E2D3B8] bg-white text-[#14295A] hover:bg-[#F3EADB]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Customization Options: Ice */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#14295A]">
                Ice Preference
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {['No Ice', 'Less Ice', 'Regular Ice'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setIce(lvl)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      ice === lvl
                        ? 'border-[#C9A24A] bg-[#C9A24A] text-[#14295A] font-bold'
                        : 'border-[#E2D3B8] bg-white text-[#14295A] hover:bg-[#F3EADB]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center justify-between pt-2 border-t border-[#E2D3B8]">
              <span className="text-xs font-bold text-[#14295A]">Quantity</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-lg border border-[#E2D3B8] text-[#14295A] font-bold flex items-center justify-center hover:bg-[#F3EADB]"
                >
                  -
                </button>
                <span className="font-bold text-sm text-[#14295A] w-4 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-7 h-7 rounded-lg border border-[#E2D3B8] text-[#14295A] font-bold flex items-center justify-center hover:bg-[#F3EADB]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Confirm Button - Primary CTA */}
            <button
              type="button"
              onClick={confirmAddToCart}
              className="w-full py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart • ₹{product.price * quantity}</span>
            </button>

          </div>
        </div>
      )}
    </>
  );
}