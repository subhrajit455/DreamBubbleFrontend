import React, { useState, useEffect, useMemo } from 'react';
import { Plus, ArrowUp, ArrowDown, GripVertical, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import {
  DataTable,
  FormDrawer,
  FormField,
  ConfirmDialog,
  StatusToggle,
} from './shared';

const toSlug = (val) =>
  String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const emptyForm = (nextOrder = 1) => ({
  name: '',
  slug: '',
  description: '',
  sortOrder: nextOrder,
  isActive: true,
});

export default function CategoryManagement() {
  const { toast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState(emptyForm(1));
  const [initialSnapshot, setInitialSnapshot] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Reorder & Toggle states
  const [togglingId, setTogglingId] = useState(null);
  const [reordering, setReordering] = useState(false);
  const [draggedId, setDraggedId] = useState(null);

  // Delete & Reassign Dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async (isCancelled = () => false) => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await api.getAdminCategories();
      if (isCancelled()) return;
      if (res.success && Array.isArray(res.data)) {
        setCategories(res.data);
      }
    } catch (err) {
      if (isCancelled()) return;
      const msg = err.message || 'Failed to load categories.';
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
    fetchCategories(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((c) => {
      if (statusFilter === 'active' && !c.isActive) return false;
      if (statusFilter === 'inactive' && c.isActive) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          c.name?.toLowerCase().includes(q) ||
          c.slug?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categories, statusFilter, searchTerm]);

  const otherCategories = useMemo(() => {
    if (!deleteTarget) return [];
    return categories.filter((c) => c._id !== deleteTarget._id);
  }, [categories, deleteTarget]);

  const isDirty = useMemo(() => {
    if (!drawerOpen) return false;
    return JSON.stringify(formData) !== initialSnapshot;
  }, [drawerOpen, formData, initialSnapshot]);

  const openCreateDrawer = () => {
    const maxOrder = categories.reduce((m, c) => Math.max(m, c.sortOrder || 0), 0);
    const nextForm = emptyForm(categories.length === 0 ? 1 : maxOrder + 1);
    setEditingCategory(null);
    setFormData(nextForm);
    setInitialSnapshot(JSON.stringify(nextForm));
    setSlugManuallyEdited(false);
    setFieldErrors({});
    setDrawerOpen(true);
  };

  const openEditDrawer = (cat) => {
    const nextForm = {
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      sortOrder: cat.sortOrder ?? 0,
      isActive: cat.isActive !== undefined ? cat.isActive : true,
    };
    setEditingCategory(cat);
    setFormData(nextForm);
    setInitialSnapshot(JSON.stringify(nextForm));
    setSlugManuallyEdited(true);
    setFieldErrors({});
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
  };

  const handleNameChange = (val) => {
    setFieldErrors((prev) => ({ ...prev, name: undefined }));
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: !slugManuallyEdited ? toSlug(val) : prev.slug,
    }));
  };

  const handleSlugChange = (val) => {
    setSlugManuallyEdited(true);
    setFieldErrors((prev) => ({ ...prev, slug: undefined }));
    setFormData((prev) => ({
      ...prev,
      slug: toSlug(val),
    }));
  };

  const validateClientForm = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Category name must be at least 2 characters.';
    }
    const resolvedSlug = formData.slug.trim() || toSlug(formData.name);
    if (!resolvedSlug) {
      errs.slug = 'Please enter a valid URL slug.';
    }
    if (Number(formData.sortOrder) < 0 || Number.isNaN(Number(formData.sortOrder))) {
      errs.sortOrder = 'Sort order must be 0 or greater.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validateClientForm()) return;

    try {
      setSaving(true);
      setFieldErrors({});

      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim() || toSlug(formData.name),
        description: formData.description.trim(),
        sortOrder: Number(formData.sortOrder) || 0,
        isActive: Boolean(formData.isActive),
      };

      if (editingCategory) {
        await api.updateAdminCategory(editingCategory._id, payload);
        toast.success(`Updated "${payload.name}" category.`);
      } else {
        await api.createAdminCategory(payload);
        toast.success(`Created "${payload.name}" category.`);
      }

      setDrawerOpen(false);
      await fetchCategories();
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error(err.message || 'Could not save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat, nextVal) => {
    try {
      setTogglingId(cat._id);
      await api.updateAdminCategory(cat._id, { isActive: nextVal });
      setCategories((prev) =>
        prev.map((item) => (item._id === cat._id ? { ...item, isActive: nextVal } : item))
      );
      toast.success(
        `${cat.name} is now ${nextVal ? 'active on the menu' : 'hidden from customers'}.`
      );
    } catch (err) {
      toast.error(err.message || 'Failed to update category status.');
    } finally {
      setTogglingId(null);
    }
  };

  const persistOrder = async (newOrderedList) => {
    const previous = categories;
    const optimistic = newOrderedList.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    setCategories(optimistic);

    try {
      setReordering(true);
      await api.reorderAdminCategories(optimistic.map((c) => c._id));
      toast.success('Category display order saved.');
    } catch (err) {
      setCategories(previous);
      toast.error(err.message || 'Failed to save category order.');
    } finally {
      setReordering(false);
    }
  };

  const handleMove = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length || reordering) return;
    const updated = [...categories];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIdx, 0, moved);
    persistOrder(updated);
  };

  const handleDropReorder = (targetId) => {
    if (!draggedId || draggedId === targetId || reordering) {
      setDraggedId(null);
      return;
    }
    const fromIdx = categories.findIndex((c) => c._id === draggedId);
    const toIdx = categories.findIndex((c) => c._id === targetId);
    setDraggedId(null);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...categories];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    persistOrder(updated);
  };

  const openDeleteDialog = (cat) => {
    setDeleteTarget(cat);
    const fallbackTarget = categories.find((c) => c._id !== cat._id)?._id || '';
    setReassignTargetId(fallbackTarget);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.itemCount > 0 && !reassignTargetId) return;

    try {
      setDeleting(true);
      const res = await api.deleteAdminCategory(
        deleteTarget._id,
        deleteTarget.itemCount > 0 ? reassignTargetId : null
      );
      toast.success(res.message || `Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      setReassignTargetId('');
      await fetchCategories();
    } catch (err) {
      toast.error(err.message || 'Could not delete category.');
    } finally {
      setDeleting(false);
    }
  };

  const isFiltered = statusFilter !== 'all' || searchTerm.trim().length > 0;

  const columns = [
    {
      key: 'sortOrder',
      label: 'Order',
      sortable: true,
      sortValue: (row) => row.sortOrder ?? 0,
      render: (row) => {
        const idx = categories.findIndex((c) => c._id === row._id);
        return (
          <div
            className="flex items-center gap-1.5"
            draggable={!isFiltered && !reordering}
            onDragStart={() => setDraggedId(row._id)}
            onDragOver={(e) => {
              if (!isFiltered) e.preventDefault();
            }}
            onDrop={() => {
              if (!isFiltered) handleDropReorder(row._id);
            }}
          >
            {!isFiltered && (
              <GripVertical
                className="w-3.5 h-3.5 text-[#3A5BA0] cursor-grab shrink-0"
                title="Drag to reorder"
              />
            )}
            <span className="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded bg-[#F3EADB] border border-[#E2D3B8] font-bold text-[#14295A]">
              {row.sortOrder ?? 0}
            </span>
            {!isFiltered && (
              <div className="flex items-center gap-0.5 ml-1">
                <button
                  type="button"
                  disabled={idx <= 0 || reordering}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMove(idx, -1);
                  }}
                  aria-label={`Move ${row.name} up`}
                  className="p-1 rounded bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === -1 || idx >= categories.length - 1 || reordering}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMove(idx, 1);
                  }}
                  aria-label={`Move ${row.name} down`}
                  className="p-1 rounded bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'name',
      label: 'Category',
      sortable: true,
      render: (row) => (
        <div className="min-w-0">
          <div className="font-bold text-sm text-[#14295A] font-heading truncate">{row.name}</div>
          <div className="text-[11px] font-mono text-[#9C7A2E] truncate">/{row.slug}</div>
          {row.description && (
            <p className="text-[11px] text-[#3A5BA0] line-clamp-1 max-w-xs mt-0.5">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'itemCount',
      label: 'Menu Items',
      sortable: true,
      sortValue: (row) => row.itemCount ?? 0,
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F3EADB] border border-[#E2D3B8] text-xs font-bold text-[#14295A]">
          {row.itemCount ?? 0} {(row.itemCount ?? 0) === 1 ? 'item' : 'items'}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      sortable: true,
      sortValue: (row) => Boolean(row.isActive),
      render: (row) => (
        <StatusToggle
          size="sm"
          checked={Boolean(row.isActive)}
          loading={togglingId === row._id}
          onChange={(nextVal) => handleToggleActive(row, nextVal)}
          activeText="Active"
          inactiveText="Hidden"
        />
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Category Management
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Organize menu sections, control display order, and hide or archive categories safely.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="self-start sm:self-auto flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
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
              Couldn't load categories.
            </h2>
            <p className="text-xs text-[#3A5BA0]">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => fetchCategories()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <DataTable
          data={filteredCategories}
          columns={columns}
        loading={loading}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search category name or slug..."
        defaultSortKey="sortOrder"
        defaultSortDir="asc"
        filters={[
          {
            key: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: 'All Statuses', value: 'all' },
              { label: 'Active Only', value: 'active' },
              { label: 'Hidden / Inactive', value: 'inactive' },
            ],
          },
        ]}
        onEdit={openEditDrawer}
        onDelete={openDeleteDialog}
        emptyTitle="No categories yet"
        emptyMessage="Create your first category so menu items appear grouped on the storefront."
        emptyAction={
          <button
            type="button"
            onClick={openCreateDrawer}
            className="px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs"
          >
            Add Category
          </button>
        }
        renderMobileCard={(row, actionsNode) => {
          const idx = categories.findIndex((c) => c._id === row._id);
          return (
            <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-3">
              <div className="min-w-0">
                <div className="font-bold text-sm text-[#14295A] font-heading truncate">
                  {row.name}
                </div>
                <div className="text-[11px] font-mono text-[#9C7A2E]">/{row.slug}</div>
                <div className="text-[11px] text-[#3A5BA0] mt-0.5">
                  Order #{row.sortOrder ?? 0} • {row.itemCount ?? 0} items
                </div>
                {row.description && (
                  <p className="text-[11px] text-[#3A5BA0] line-clamp-1 mt-1">
                    {row.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#E2D3B8]">
                <div className="flex items-center gap-2">
                  <StatusToggle
                    size="sm"
                    checked={Boolean(row.isActive)}
                    loading={togglingId === row._id}
                    onChange={(nextVal) => handleToggleActive(row, nextVal)}
                    activeText="Active"
                    inactiveText="Hidden"
                  />
                  {!isFiltered && (
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        disabled={idx <= 0 || reordering}
                        onClick={() => handleMove(idx, -1)}
                        className="p-1.5 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] disabled:opacity-35"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx >= categories.length - 1 || reordering}
                        onClick={() => handleMove(idx, 1)}
                        className="p-1.5 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] disabled:opacity-35"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {actionsNode}
              </div>
            </div>
          );
        }}
        />
      )}

      {/* Add / Edit Slide-over FormDrawer */}
      <FormDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        onSubmit={handleSave}
        title={editingCategory ? `Edit "${editingCategory.name}"` : 'Add Category'}
        subtitle="Categories group items on the customer menu and can be hidden at any time."
        submitLabel={editingCategory ? 'Update Category' : 'Create Category'}
        saving={saving}
        isDirty={isDirty}
      >
        <FormField label="Category name" htmlFor="cat-name" required error={fieldErrors.name}>
          <input
            id="cat-name"
            type="text"
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="e.g. Signature Boba"
            className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
          />
        </FormField>

        <FormField
          label="URL slug"
          htmlFor="cat-slug"
          required
          error={fieldErrors.slug}
          hint="Auto-generated from name; lowercase letters, numbers, and hyphens only."
        >
          <input
            id="cat-slug"
            type="text"
            value={formData.slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="signature-boba"
            className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] font-mono text-xs text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="cat-description"
          error={fieldErrors.description}
        >
          <textarea
            id="cat-description"
            rows={2}
            value={formData.description}
            onChange={(e) => {
              setFieldErrors((prev) => ({ ...prev, description: undefined }));
              setFormData((prev) => ({ ...prev, description: e.target.value }));
            }}
            placeholder="Short summary shown in admin & category details..."
            className="w-full p-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
          <FormField label="Sort order" htmlFor="cat-sort-order" error={fieldErrors.sortOrder}>
            <input
              id="cat-sort-order"
              type="number"
              min="0"
              value={formData.sortOrder}
              onChange={(e) => {
                setFieldErrors((prev) => ({ ...prev, sortOrder: undefined }));
                setFormData((prev) => ({ ...prev, sortOrder: e.target.value }));
              }}
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:ring-[3px] focus:ring-[#C9A24A]/25 focus:outline-none"
            />
          </FormField>

          <div className="pt-2 sm:pt-4">
            <StatusToggle
              checked={Boolean(formData.isActive)}
              onChange={(val) => setFormData((prev) => ({ ...prev, isActive: val }))}
              label="Active on customer menu"
            />
          </div>
        </div>
      </FormDrawer>

      {/* Delete Confirmation Dialog with Item Block + Reassign Option */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
            setReassignTargetId('');
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        itemName={deleteTarget?.name || ''}
        description={
          deleteTarget?.itemCount > 0
            ? 'This category currently contains active menu items. Reassign them before removing the category.'
            : 'This will archive the category and remove it from active menu filters.'
        }
        confirmLabel={
          deleteTarget?.itemCount > 0 ? 'Reassign & Delete' : 'Delete'
        }
        loading={deleting}
        disabled={
          Boolean(deleteTarget?.itemCount > 0) &&
          (otherCategories.length === 0 || !reassignTargetId)
        }
      >
        {deleteTarget?.itemCount > 0 && (
          <div className="p-3.5 rounded-xl bg-[#B5443A]/10 border border-[#B5443A]/35 space-y-2.5">
            <div className="flex items-start gap-2 text-xs font-bold text-[#B5443A]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Move or delete the {deleteTarget.itemCount}{' '}
                {deleteTarget.itemCount === 1 ? 'item' : 'items'} in this category first.
              </span>
            </div>

            {otherCategories.length > 0 ? (
              <div className="space-y-1">
                <label
                  htmlFor="reassign-target"
                  className="block text-[11px] font-bold text-[#14295A]"
                >
                  Reassign {deleteTarget.itemCount} item(s) to another category:
                </label>
                <select
                  id="reassign-target"
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FBF7EF] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                >
                  <option value="">Select destination category...</option>
                  {otherCategories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} {!c.isActive ? '(Hidden)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-[11px] text-[#B5443A]">
                Create another category first or delete the items inside this category before deleting it.
              </p>
            )}
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
