import { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { useOutlet } from '../context/OutletContext';

const isProductInStock = (product, hasOutlet) => {
  if (!product || product.isAvailable === false) return false;
  if (!hasOutlet) return true;
  const stockInfo = product.outletStock;
  if (!stockInfo) return true;
  return !stockInfo.isOutOfStock && stockInfo.stockQuantity > 0;
};

/**
 * Fetches the active bestseller product for the currently selected kitchen outlet:
 * - Primary: GET /api/products/bestseller (top ordered non-cancelled item in last 30 days, in stock).
 * - Fallback (if endpoint unavailable): first available, in-stock product with isBestseller=true,
 *   then first available, in-stock product.
 */
export function useBestsellerProduct() {
  const { selectedOutlet, loading: outletLoading } = useOutlet();
  const [bestseller, setBestseller] = useState(null);
  const [loading, setLoading] = useState(true);

  const outletId = selectedOutlet?._id || '';

  useEffect(() => {
    if (outletLoading && !outletId) return;

    let cancelled = false;

    const loadBestseller = async () => {
      try {
        setLoading(true);
        const params = outletId ? { outletId } : {};

        try {
          const res = await api.getBestsellerProduct(params);
          if (!cancelled && res.success) {
            setBestseller(res.data || null);
            return;
          }
        } catch (_) {
          // Fallback if remote backend instance hasn't deployed /products/bestseller yet
          const listRes = await api.getProducts(params);
          if (!cancelled && listRes.success && Array.isArray(listRes.data)) {
            const inStock = listRes.data.filter((p) => isProductInStock(p, Boolean(outletId)));
            const picked = inStock.find((p) => p.isBestseller) || inStock[0] || null;
            setBestseller(picked ? { ...picked, recentOrderCount: 0 } : null);
            return;
          }
        }

        if (!cancelled) setBestseller(null);
      } catch (_) {
        if (!cancelled) setBestseller(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBestseller();

    return () => {
      cancelled = true;
    };
  }, [outletId, outletLoading]);

  return { bestseller, loading, selectedOutlet };
}

export default useBestsellerProduct;
