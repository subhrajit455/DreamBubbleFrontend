import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Clock, Star, RefreshCw } from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';
import { DataTable, StatusToggle } from '../admin/shared';
import { useOutletPortal } from './OutletLayout';

export default function OutletMenu() {
  const { toast } = useToast();
  const { activeOutlet, outletId, outletParams, refreshOutletContext } = useOutletPortal();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dietFilter, setDietFilter] = useState('all');
  const [branchStatusFilter, setBranchStatusFilter] = useState('all');

  const fetchMenu = useCallback(async () => {
    if (!outletId) return;
    try {
      setLoading(true);
      const res = await api.getOutletMenu(outletParams);
      if (res.success) {
        setItems(res.data || []);
        setCategories(res.categories || []);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load branch menu.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outletId]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const handleToggleBranchAvailability = async (item, nextVal) => {
    try {
      setTogglingId(item._id);
      const res = await api.toggleOutletMenuAvailability(item._id, nextVal, outletParams);
      if (res.success && res.data) {
        setItems((prev) =>
          prev.map((row) => (row._id === item._id ? res.data : row))
        );
        toast.success(
          res.message || `"${item.name}" ${nextVal ? 'enabled' : 'paused'} at this branch.`
        );
        refreshOutletContext();
      }
    } catch (err) {
      toast.error(err.message || 'Could not update item availability.');
    } finally {
      setTogglingId(null);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== 'all') {
        const catId = item.category?._id || item.category;
        if (String(catId) !== categoryFilter) return false;
      }
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'non-veg' && item.isVeg) return false;
      if (branchStatusFilter === 'offered' && !item.isOfferedAtOutlet) return false;
      if (branchStatusFilter === 'paused' && item.isOfferedAtOutlet) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const inName = item.name?.toLowerCase().includes(q);
        const inDesc = item.description?.toLowerCase().includes(q);
        const inCat = item.category?.name?.toLowerCase().includes(q);
        if (!inName && !inDesc && !inCat) return false;
      }
      return true;
    });
  }, [items, categoryFilter, dietFilter, branchStatusFilter, searchTerm]);

  const columns = [
    {
      key: 'name',
      label: 'Menu Item',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#E2D3B8] bg-[#F3EADB]">
            <SafeImage
              src={row.imageUrl || row.image}
              alt={row.name}
              className="w-12 h-12 object-cover"
              iconClassName="w-5 h-5 text-[#9C7A2E]/75"
            />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[#14295A] text-sm font-heading flex items-center gap-1.5 flex-wrap">
              <span>{row.name}</span>
              {row.isBestseller && (
                <span className="bg-[#C9A24A] text-[#14295A] text-[9px] font-bold uppercase px-1.5 py-0.5 rounded inline-flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-[#14295A]" />
                  <span>Bestseller</span>
                </span>
              )}
            </div>
            {row.description && (
              <p className="text-[11px] text-[#3A5BA0] line-clamp-1 max-w-xs mt-0.5">
                {row.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'category.name',
      label: 'Category',
      sortable: true,
      sortValue: (row) => row.category?.name || '',
      render: (row) => (
        <div className="space-y-1">
          <span className="inline-block bg-[#F3EADB] text-[#14295A] font-bold px-2.5 py-1 rounded-lg border border-[#E2D3B8]">
            {row.category?.name || 'Uncategorized'}
          </span>
          {row.category?.isActive === false && (
            <span className="block text-[10px] font-semibold text-[#B5443A]">
              Category hidden by HQ
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price & Prep',
      sortable: true,
      sortValue: (row) => Number(row.price) || 0,
      render: (row) => (
        <div>
          <div className="font-bold text-[#14295A] text-sm font-heading">₹{row.price}</div>
          <div className="text-[10px] text-[#3A5BA0] flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{row.prepTimeMinutes ?? 15} mins</span>
          </div>
        </div>
      ),
    },
    {
      key: 'outletStock.stockQuantity',
      label: 'Branch Stock',
      sortable: true,
      sortValue: (row) => row.outletStock?.stockQuantity ?? 0,
      render: (row) => {
        const qty = row.outletStock?.stockQuantity ?? 0;
        const isOut = row.outletStock?.isOutOfStock || qty <= 0;
        return (
          <div className="space-y-0.5">
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isOut
                  ? 'bg-[#B5443A]/15 text-[#B5443A]'
                  : 'bg-[#3F7D5C]/15 text-[#3F7D5C]'
              }`}
            >
              {isOut ? 'Sold Out' : `${qty} units`}
            </span>
            {!row.isAvailable && (
              <span className="block text-[10px] font-semibold text-[#B5443A]">
                Paused globally by HQ
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'isOfferedAtOutlet',
      label: 'Offered at Branch',
      sortable: true,
      sortValue: (row) => Boolean(row.isOfferedAtOutlet),
      render: (row) => (
        <StatusToggle
          size="sm"
          checked={Boolean(row.isOfferedAtOutlet)}
          disabled={!row.isAvailable || row.category?.isActive === false}
          loading={togglingId === row._id}
          onChange={(val) => handleToggleBranchAvailability(row, val)}
          activeText="Available"
          inactiveText="Paused"
        />
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Branch Menu Availability
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Toggle which catalog items are available at{' '}
            <strong className="text-[#14295A]">{activeOutlet?.name}</strong>. Global pricing and
            recipes are managed by Operations Admin.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchMenu}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#FBF7EF] text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Menu</span>
        </button>
      </div>

      <DataTable
        data={filteredItems}
        columns={columns}
        loading={loading}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search drinks, snacks, categories..."
        filters={[
          {
            key: 'category',
            label: 'Category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { label: 'All Categories', value: 'all' },
              ...categories.map((c) => ({
                label: c.isActive === false ? `${c.name} (Hidden)` : c.name,
                value: c._id,
              })),
            ],
          },
          {
            key: 'diet',
            label: 'Dietary',
            value: dietFilter,
            onChange: setDietFilter,
            options: [
              { label: 'All Dietary', value: 'all' },
              { label: 'Veg Only', value: 'veg' },
              { label: 'Non-Veg Only', value: 'non-veg' },
            ],
          },
          {
            key: 'branchStatus',
            label: 'Branch Availability',
            value: branchStatusFilter,
            onChange: setBranchStatusFilter,
            options: [
              { label: 'All Items', value: 'all' },
              { label: 'Offered at Branch', value: 'offered' },
              { label: 'Paused at Branch', value: 'paused' },
            ],
          },
        ]}
        emptyTitle="No menu items match"
        emptyMessage="Adjust your filters to view other items from the catalog."
        renderMobileCard={(row) => (
          <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E2D3B8] bg-[#F3EADB]">
                <SafeImage
                  src={row.imageUrl || row.image}
                  alt={row.name}
                  className="w-14 h-14 object-cover"
                  iconClassName="w-6 h-6 text-[#9C7A2E]/75"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm text-[#14295A] font-heading truncate">
                  {row.name}
                </div>
                <div className="text-[11px] text-[#3A5BA0] font-semibold">
                  {row.category?.name || 'Uncategorized'} • ₹{row.price}
                </div>
                {!row.isAvailable && (
                  <div className="text-[10px] text-[#B5443A] font-bold">Paused by HQ</div>
                )}
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#E2D3B8] flex items-center justify-between">
              <StatusToggle
                size="sm"
                checked={Boolean(row.isOfferedAtOutlet)}
                disabled={!row.isAvailable || row.category?.isActive === false}
                loading={togglingId === row._id}
                onChange={(val) => handleToggleBranchAvailability(row, val)}
                activeText="Offered"
                inactiveText="Paused"
              />
              <span className="text-[11px] font-bold text-[#3A5BA0]">
                Stock: {row.outletStock?.stockQuantity ?? 0}
              </span>
            </div>
          </div>
        )}
      />
    </div>
  );
}
