import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Plus, Clock, Star, Store, Check, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';
import {
  DataTable,
  FormDrawer,
  FormField,
  ConfirmDialog,
  ImageUpload,
  StatusToggle,
} from './shared';

const createEmptyForm = (defaultCatId = '', allOutletIds = []) => ({
  name: '',
  category: defaultCatId,
  description: '',
  price: '',
  prepTimeMinutes: 15,
  imageUrl: '',
  imageFileId: null,
  isVeg: true,
  isBestseller: false,
  calories: '250 kcal',
  tags: 'Bestseller, Boba',
  isAvailable: true,
  availableOutlets: allOutletIds,
});

export default function ProductManagement() {
  const { toast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [outletFilter, setOutletFilter] = useState('all');
  const [dietFilter, setDietFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  // FormDrawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(createEmptyForm());
  const [initialSnapshot, setInitialSnapshot] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const unsavedUploadIdsRef = useRef(new Set());

  // Inline quick toggle & delete state
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async (isCancelled = () => false) => {
    try {
      setLoading(true);
      setLoadError('');
      const [prodRes, catRes, outRes] = await Promise.all([
        api.getAdminProducts(),
        api.getAdminCategories(),
        api.getOutlets(),
      ]);

      if (isCancelled()) return;
      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
      if (outRes.success) setOutlets(outRes.data);
    } catch (err) {
      if (isCancelled()) return;
      const msg = err.message || 'Failed to load menu catalog.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      if (!isCancelled()) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchData(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'all') {
        const catId = p.category?._id || p.category;
        if (String(catId) !== categoryFilter) return false;
      }

      if (outletFilter !== 'all') {
        const list = p.availableOutlets || [];
        if (!list.some((oid) => String(oid) === outletFilter)) return false;
      }

      if (dietFilter === 'veg' && !p.isVeg) return false;
      if (dietFilter === 'non-veg' && p.isVeg) return false;

      if (availabilityFilter === 'available' && !p.isAvailable) return false;
      if (availabilityFilter === 'unavailable' && p.isAvailable) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const inName = p.name?.toLowerCase().includes(q);
        const inDesc = p.description?.toLowerCase().includes(q);
        const inTags = Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q));
        const inCat = p.category?.name?.toLowerCase().includes(q);
        if (!inName && !inDesc && !inTags && !inCat) return false;
      }

      return true;
    });
  }, [products, categoryFilter, outletFilter, dietFilter, availabilityFilter, searchTerm]);

  const isDirty = useMemo(() => {
    if (!drawerOpen) return false;
    return JSON.stringify(formData) !== initialSnapshot;
  }, [drawerOpen, formData, initialSnapshot]);

  const openCreateDrawer = () => {
    unsavedUploadIdsRef.current.clear();
    const defaultCat = categories[0]?._id || '';
    const allOutIds = outlets.map((o) => o._id);
    const nextForm = createEmptyForm(defaultCat, allOutIds);
    setEditingProduct(null);
    setFormData(nextForm);
    setInitialSnapshot(JSON.stringify(nextForm));
    setFieldErrors({});
    setIsImageUploading(false);
    setDrawerOpen(true);
  };

  const openEditDrawer = (product) => {
    unsavedUploadIdsRef.current.clear();
    const allOutIds = outlets.map((o) => o._id);
    const nextForm = {
      name: product.name || '',
      category: product.category?._id || product.category || categories[0]?._id || '',
      description: product.description || '',
      price: product.price ?? '',
      prepTimeMinutes: product.prepTimeMinutes ?? 15,
      imageUrl: product.imageUrl || product.image || '',
      imageFileId: product.imageFileId || null,
      isVeg: product.isVeg !== undefined ? product.isVeg : true,
      isBestseller: Boolean(product.isBestseller),
      calories: product.calories || '',
      tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
      isAvailable: product.isAvailable !== undefined ? product.isAvailable : true,
      availableOutlets: Array.isArray(product.availableOutlets)
        ? product.availableOutlets.map(String)
        : allOutIds,
    };
    setEditingProduct(product);
    setFormData(nextForm);
    setInitialSnapshot(JSON.stringify(nextForm));
    setFieldErrors({});
    setIsImageUploading(false);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const pendingIds = Array.from(unsavedUploadIdsRef.current);
    unsavedUploadIdsRef.current.clear();
    pendingIds.forEach((id) => {
      api.deleteUploadedImage(id).catch(() => {});
    });
    setIsImageUploading(false);
    setDrawerOpen(false);
  };

  const validateClient = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Item name must be at least 2 characters.';
    }
    if (!formData.category) {
      errs.category = 'Please select a category.';
    }
    const priceNum = Number(formData.price);
    if (formData.price === '' || Number.isNaN(priceNum) || priceNum < 1) {
      errs.price = 'Price must be at least ₹1.';
    }
    const prepNum = Number(formData.prepTimeMinutes);
    if (formData.prepTimeMinutes === '' || Number.isNaN(prepNum) || prepNum < 1) {
      errs.prepTimeMinutes = 'Prep time must be at least 1 minute.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validateClient() || isImageUploading) return;

    try {
      setSaving(true);
      setFieldErrors({});

      const tagsArray = formData.tags
        ? formData.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        price: Number(formData.price),
        prepTimeMinutes: Number(formData.prepTimeMinutes) || 15,
        imageUrl: formData.imageUrl,
        image: formData.imageUrl,
        imageFileId: formData.imageFileId,
        calories: formData.calories.trim(),
        tags: tagsArray,
        isVeg: Boolean(formData.isVeg),
        isBestseller: Boolean(formData.isBestseller),
        isAvailable: Boolean(formData.isAvailable),
        availableOutlets: formData.availableOutlets,
      };

      if (editingProduct) {
        await api.updateAdminProduct(editingProduct._id, payload);
        toast.success(`Updated "${payload.name}".`);
      } else {
        await api.createAdminProduct(payload);
        toast.success(`Added "${payload.name}" to the menu.`);
      }

      unsavedUploadIdsRef.current.clear();
      setDrawerOpen(false);
      await fetchData();
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error(err.message || 'Failed to save menu item.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleAvailable = async (product, nextVal) => {
    try {
      setTogglingId(product._id);
      await api.updateAdminProduct(product._id, { isAvailable: nextVal });
      setProducts((prev) =>
        prev.map((item) => (item._id === product._id ? { ...item, isAvailable: nextVal } : item))
      );
      toast.success(
        `"${product.name}" marked ${nextVal ? 'available' : 'unavailable'}.`
      );
    } catch (err) {
      toast.error(err.message || 'Could not update availability.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await api.deleteAdminProduct(deleteTarget._id);
      toast.success(res.message || `Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete menu item.');
    } finally {
      setDeleting(false);
    }
  };

  const toggleOutletSelection = (outletId) => {
    setFormData((prev) => {
      const exists = prev.availableOutlets.includes(outletId);
      return {
        ...prev,
        availableOutlets: exists
          ? prev.availableOutlets.filter((id) => id !== outletId)
          : [...prev.availableOutlets, outletId],
      };
    });
  };

  const columns = [
    {
      key: 'name',
      label: 'Item',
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
          {row.category && row.category.isActive === false && (
            <span className="block text-[10px] font-semibold text-[#B5443A]">
              Category hidden
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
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
      key: 'isVeg',
      label: 'Dietary & Outlets',
      sortable: true,
      sortValue: (row) => Number(Boolean(row.isVeg)),
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            {row.isVeg ? (
              <span className="text-[10px] text-[#3F7D5C] font-bold bg-[#3F7D5C]/15 border border-[#3F7D5C]/30 px-2 py-0.5 rounded">
                Veg
              </span>
            ) : (
              <span className="text-[10px] text-[#B5443A] font-bold bg-[#B5443A]/15 border border-[#B5443A]/30 px-2 py-0.5 rounded">
                Non-Veg
              </span>
            )}
            {row.calories && (
              <span className="text-[10px] text-[#3A5BA0] font-medium">{row.calories}</span>
            )}
          </div>
          <div className="text-[10px] text-[#9C7A2E] font-semibold flex items-center gap-1">
            <Store className="w-3 h-3 shrink-0" />
            <span>
              {(row.availableOutlets || []).length} / {outlets.length || 0} outlets
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'isAvailable',
      label: 'Available',
      sortable: true,
      sortValue: (row) => Boolean(row.isAvailable),
      render: (row) => (
        <StatusToggle
          size="sm"
          checked={Boolean(row.isAvailable)}
          loading={togglingId === row._id}
          onChange={(val) => handleQuickToggleAvailable(row, val)}
          activeText="Available"
          inactiveText="Disabled"
        />
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Menu Items Management
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Configure drinks &amp; bites, pricing, prep time, VaisBucket photos, and per-outlet availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Error Banner or Data Table */}
      {loadError ? (
        <div
          role="alert"
          className="bg-[#FBF7EF] text-[#14295A] p-8 rounded-card border border-[#B5443A]/40 shadow-card flex flex-col items-center justify-center text-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-[#B5443A]/15 text-[#B5443A] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-md">
            <h2 className="text-sm font-bold text-[#14295A] font-heading">
              Couldn't load categories or menu items.
            </h2>
            <p className="text-xs text-[#3A5BA0]">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => fetchData()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <DataTable
          data={filteredProducts}
          columns={columns}
        loading={loading}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search item name, tags, category..."
        filters={[
          {
            key: 'category',
            label: 'Filter by category',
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
            key: 'outlet',
            label: 'Filter by outlet',
            value: outletFilter,
            onChange: setOutletFilter,
            options: [
              { label: 'All Outlets', value: 'all' },
              ...outlets.map((o) => ({ label: o.name, value: o._id })),
            ],
          },
          {
            key: 'diet',
            label: 'Filter by dietary',
            value: dietFilter,
            onChange: setDietFilter,
            options: [
              { label: 'All Dietary', value: 'all' },
              { label: 'Veg Only', value: 'veg' },
              { label: 'Non-Veg Only', value: 'non-veg' },
            ],
          },
          {
            key: 'availability',
            label: 'Filter by availability',
            value: availabilityFilter,
            onChange: setAvailabilityFilter,
            options: [
              { label: 'All Statuses', value: 'all' },
              { label: 'Available Only', value: 'available' },
              { label: 'Unavailable Only', value: 'unavailable' },
            ],
          },
        ]}
        onEdit={openEditDrawer}
        onDelete={(row) => setDeleteTarget(row)}
        emptyTitle="No menu items match"
        emptyMessage="Adjust your filters or add a new drink or snack to the catalog."
        emptyAction={
          <button
            type="button"
            onClick={openCreateDrawer}
            className="px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs"
          >
            Add Menu Item
          </button>
        }
        renderMobileCard={(row, actionsNode) => (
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
                <div className="font-bold text-sm text-[#14295A] font-heading truncate flex items-center gap-1.5">
                  <span className="truncate">{row.name}</span>
                  {row.isBestseller && (
                    <span className="bg-[#C9A24A] text-[#14295A] text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">
                      ★
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#3A5BA0] font-semibold">
                  {row.category?.name || 'Uncategorized'} • {row.prepTimeMinutes ?? 15} mins
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold text-xs text-[#14295A]">₹{row.price}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                      row.isVeg
                        ? 'text-[#3F7D5C] bg-[#3F7D5C]/15 border-[#3F7D5C]/30'
                        : 'text-[#B5443A] bg-[#B5443A]/15 border-[#B5443A]/30'
                    }`}
                  >
                    {row.isVeg ? 'Veg' : 'Non-Veg'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-[#E2D3B8]">
              <StatusToggle
                size="sm"
                checked={Boolean(row.isAvailable)}
                loading={togglingId === row._id}
                onChange={(val) => handleQuickToggleAvailable(row, val)}
                activeText="Available"
                inactiveText="Disabled"
              />
              {actionsNode}
            </div>
          </div>
        )}
        />
      )}

      {/* Add / Edit Menu Item Drawer */}
      <FormDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        onSubmit={handleSave}
        title={editingProduct ? `Edit "${editingProduct.name}"` : 'Add Menu Item'}
        subtitle="Configure pricing, category, prep time, photo, and kitchen availability."
        submitLabel={editingProduct ? 'Update Menu Item' : 'Add Menu Item'}
        saving={saving}
        isUploading={isImageUploading}
        isDirty={isDirty}
        maxWidthClass="md:max-w-xl"
      >
        <FormField label="Item name" htmlFor="item-name" required error={fieldErrors.name}>
          <input
            id="item-name"
            type="text"
            value={formData.name}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, name: undefined }));
              setFormData((prev) => ({ ...prev, name: e.target.value }));
            }}
            placeholder="e.g. Roasted Oolong Milk Tea"
            className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <FormField label="Category" htmlFor="item-category" required error={fieldErrors.category}>
            <select
              id="item-category"
              value={formData.category}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, category: undefined }));
                setFormData((prev) => ({ ...prev, category: e.target.value }));
              }}
              className="w-full h-11 px-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] font-semibold focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            >
              <option value="">Select category...</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} {c.isActive === false ? '(Hidden)' : ''}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Price (₹)" htmlFor="item-price" required error={fieldErrors.price}>
            <input
              id="item-price"
              type="number"
              min="1"
              step="1"
              value={formData.price}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, price: undefined }));
                setFormData((prev) => ({ ...prev, price: e.target.value }));
              }}
              placeholder="229"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            />
          </FormField>

          <FormField
            label="Prep time (mins)"
            htmlFor="item-prep"
            required
            error={fieldErrors.prepTimeMinutes}
          >
            <input
              id="item-prep"
              type="number"
              min="1"
              max="240"
              value={formData.prepTimeMinutes}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, prepTimeMinutes: undefined }));
                setFormData((prev) => ({ ...prev, prepTimeMinutes: e.target.value }));
              }}
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            />
          </FormField>
        </div>

        <FormField label="Description" htmlFor="item-desc" error={fieldErrors.description}>
          <textarea
            id="item-desc"
            rows={2}
            value={formData.description}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, description: undefined }));
              setFormData((prev) => ({ ...prev, description: e.target.value }));
            }}
            placeholder="Ingredients, flavors, textures..."
            className="w-full p-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
          />
        </FormField>

        <FormField label="Product image" error={fieldErrors.imageUrl}>
          <ImageUpload
            imageUrl={formData.imageUrl}
            imageFileId={formData.imageFileId}
            folder="menu-items"
            onChange={({ imageUrl, imageFileId }) =>
              setFormData((prev) => ({ ...prev, imageUrl, imageFileId }))
            }
            onUploadStateChange={setIsImageUploading}
            onTempFileUploaded={(id) => unsavedUploadIdsRef.current.add(id)}
            onTempFileRemoved={(id) => unsavedUploadIdsRef.current.delete(id)}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField label="Tags (comma separated)" htmlFor="item-tags" error={fieldErrors.tags}>
            <input
              id="item-tags"
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData((prev) => ({ ...prev, tags: e.target.value }))}
              placeholder="Creamy, Bestseller"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            />
          </FormField>

          <FormField label="Calories info" htmlFor="item-calories" error={fieldErrors.calories}>
            <input
              id="item-calories"
              type="text"
              value={formData.calories}
              onChange={(e) => setFormData((prev) => ({ ...prev, calories: e.target.value }))}
              placeholder="250 kcal"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            />
          </FormField>
        </div>

        {/* Toggles Row */}
        <div className="p-3.5 rounded-xl bg-[#F3EADB] border border-[#E2D3B8] flex flex-wrap items-center gap-5">
          <StatusToggle
            checked={Boolean(formData.isAvailable)}
            onChange={(val) => setFormData((prev) => ({ ...prev, isAvailable: val }))}
            label="Available on menu"
          />

          <StatusToggle
            checked={Boolean(formData.isVeg)}
            onChange={(val) => setFormData((prev) => ({ ...prev, isVeg: val }))}
            label="100% Vegetarian"
          />

          <StatusToggle
            checked={Boolean(formData.isBestseller)}
            onChange={(val) => setFormData((prev) => ({ ...prev, isBestseller: val }))}
            label="Mark as Bestseller"
          />
        </div>

        {/* Multi-select Outlet Availability */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-bold text-[#14295A]">
                Outlet availability
              </label>
              <p className="text-[11px] text-[#3A5BA0]">
                Available at {formData.availableOutlets.length} of {outlets.length} kitchen(s)
              </p>
            </div>
            {outlets.length > 0 && (
              <div className="flex items-center gap-2 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      availableOutlets: outlets.map((o) => o._id),
                    }))
                  }
                  className="text-[#9C7A2E] hover:underline"
                >
                  Select all
                </button>
                <span className="text-[#E2D3B8]">|</span>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      availableOutlets: [],
                    }))
                  }
                  className="text-[#3A5BA0] hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {outlets.length === 0 ? (
            <p className="text-xs text-[#3A5BA0] italic">No kitchen outlets found yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {outlets.map((outlet) => {
                const selected = formData.availableOutlets.includes(outlet._id);
                return (
                  <button
                    key={outlet._id}
                    type="button"
                    onClick={() => toggleOutletSelection(outlet._id)}
                    className={`p-2.5 rounded-lg border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      selected
                        ? 'bg-[#C9A24A]/15 border-[#C9A24A] text-[#14295A] font-bold'
                        : 'bg-[#F3EADB]/60 border-[#E2D3B8] text-[#3A5BA0] hover:bg-[#F3EADB]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{outlet.name}</div>
                      <div className="text-[10px] font-normal opacity-85 truncate">
                        {outlet.city} {!outlet.isActive && '• Inactive'}
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#C9A24A] border-[#9C7A2E] text-[#14295A]'
                          : 'bg-[#FBF7EF] border-[#E2D3B8]'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </FormDrawer>

      {/* Soft Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Menu Item"
        itemName={deleteTarget?.name || ''}
        description="This will hide the item from all menus, clean up its outlet inventory records, and permanently remove its uploaded image from VaisBucket."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
