import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  KeyRound,
  Mail,
  Phone,
  Store,
  Edit2,
  Trash2,
  ArrowLeft,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import { FormField, StatusToggle, ConfirmDialog } from './shared';

const createEmptyAccountForm = (defaultOutletId = '') => ({
  name: '',
  email: '',
  phone: '',
  password: '',
  outletId: defaultOutletId,
  isActive: true,
});

export default function OutletAccountsDrawer({
  open,
  onClose,
  outlets = [],
  accounts = [],
  initialOutletId = 'all',
  onAccountsChanged,
}) {
  const { toast } = useToast();

  const [filterOutletId, setFilterOutletId] = useState(initialOutletId || 'all');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState(createEmptyAccountForm());
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (open) {
      setFilterOutletId(initialOutletId || 'all');
      setViewMode('list');
      setEditingAccount(null);
      setFieldErrors({});
    }
  }, [open, initialOutletId]);

  const filteredAccounts = useMemo(() => {
    if (!filterOutletId || filterOutletId === 'all') return accounts;
    return accounts.filter(
      (acc) => String(acc.outlet?._id || acc.outlet || '') === String(filterOutletId)
    );
  }, [accounts, filterOutletId]);

  if (!open) return null;

  const openCreateForm = () => {
    const defaultOutlet =
      filterOutletId && filterOutletId !== 'all'
        ? filterOutletId
        : outlets[0]?._id || '';
    setEditingAccount(null);
    setFormData(createEmptyAccountForm(defaultOutlet));
    setFieldErrors({});
    setViewMode('form');
  };

  const openEditForm = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name || '',
      email: account.email || '',
      phone: account.phone || '',
      password: '',
      outletId: account.outlet?._id || account.outlet || outlets[0]?._id || '',
      isActive: account.isActive !== false,
    });
    setFieldErrors({});
    setViewMode('form');
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.outletId) {
      errs.outletId = 'Please select a branch.';
    }
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Manager name must be at least 2 characters.';
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!editingAccount && (!formData.password || formData.password.length < 6)) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (editingAccount && formData.password && formData.password.length < 6) {
      errs.password = 'New password must be at least 6 characters.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      setFieldErrors({});

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        outletId: formData.outletId,
        isActive: Boolean(formData.isActive),
      };
      if (formData.password) {
        payload.password = formData.password;
      }

      if (editingAccount) {
        await api.updateAdminOutletUser(editingAccount._id, payload);
        toast.success(`Updated login for ${payload.email}.`);
      } else {
        await api.createAdminOutletUser(payload);
        toast.success(`Created outlet login for ${payload.email}.`);
      }

      await onAccountsChanged?.();
      setViewMode('list');
      setEditingAccount(null);
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error(err.message || 'Could not save outlet login.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (account, nextVal) => {
    try {
      setTogglingId(account._id);
      await api.updateAdminOutletUser(account._id, { isActive: nextVal });
      toast.success(
        `${account.email} ${nextVal ? 'activated' : 'suspended'}.`
      );
      await onAccountsChanged?.();
    } catch (err) {
      toast.error(err.message || 'Could not update login status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.deleteAdminOutletUser(deleteTarget._id);
      toast.success(`Removed login "${deleteTarget.email}".`);
      setDeleteTarget(null);
      await onAccountsChanged?.();
    } catch (err) {
      toast.error(err.message || 'Could not delete outlet login.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[#14295A]/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Outlet Manager Logins"
        onClick={onClose}
      >
        <div
          className="w-full h-full md:max-w-xl bg-[#FBF7EF] text-[#14295A] md:border-l border-[#E2D3B8] shadow-2xl flex flex-col animate-drawer-in"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#14295A] text-[#FBF7EF] border-b border-[#1F3D7A] flex items-start justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#E8CF8F] shrink-0" />
                <h2 className="text-base sm:text-lg font-bold font-heading text-[#FBF7EF] truncate">
                  {viewMode === 'form'
                    ? editingAccount
                      ? 'Edit Outlet Manager'
                      : 'Create Outlet Manager Login'
                    : 'Outlet Portal Accounts'}
                </h2>
              </div>
              <p className="text-[11px] text-[#DCE4F3] mt-0.5">
                Assign branch credentials so outlet staff can sign in to /outlet for their kitchen only.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="p-1.5 rounded-lg text-[#DCE4F3] hover:text-white hover:bg-[#1F3D7A] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {viewMode === 'list' ? (
            <>
              {/* Toolbar */}
              <div className="p-4 bg-[#F3EADB] border-b border-[#E2D3B8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
                <select
                  aria-label="Filter accounts by outlet"
                  value={filterOutletId}
                  onChange={(e) => setFilterOutletId(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-[#FBF7EF] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                >
                  <option value="all">All Branches ({accounts.length})</option>
                  {outlets.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={outlets.length === 0}
                  onClick={openCreateForm}
                  className="px-3.5 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Manager Login</span>
                </button>
              </div>

              {/* Accounts List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                {filteredAccounts.length === 0 ? (
                  <div className="bg-white rounded-card border border-[#E2D3B8] p-8 text-center space-y-2">
                    <KeyRound className="w-8 h-8 mx-auto text-[#9C7A2E]/70" />
                    <h3 className="font-bold text-sm text-[#14295A] font-heading">
                      No outlet logins configured
                    </h3>
                    <p className="text-xs text-[#3A5BA0] max-w-xs mx-auto">
                      Create a manager account to let this branch manage its own orders, inventory, and status.
                    </p>
                    {outlets.length > 0 && (
                      <button
                        type="button"
                        onClick={openCreateForm}
                        className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Outlet Login</span>
                      </button>
                    )}
                  </div>
                ) : (
                  filteredAccounts.map((acc) => (
                    <div
                      key={acc._id}
                      className="bg-white rounded-card border border-[#E2D3B8] p-4 shadow-xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#14295A] font-heading">
                              {acc.name}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[10px] font-bold text-[#9C7A2E]">
                              <Store className="w-3 h-3" />
                              <span>{acc.outlet?.name || 'Unassigned'}</span>
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#3A5BA0]">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span>{acc.email}</span>
                            </span>
                            {acc.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                <span>{acc.phone}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditForm(acc)}
                            className="p-1.5 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] border border-[#E2D3B8]"
                            title="Edit account"
                            aria-label="Edit account"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(acc)}
                            className="p-1.5 rounded-lg bg-[#B5443A]/10 hover:bg-[#B5443A]/20 text-[#B5443A] border border-[#B5443A]/25"
                            title="Delete account"
                            aria-label="Delete account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[#E2D3B8]/60 flex items-center justify-between">
                        <StatusToggle
                          size="sm"
                          checked={acc.isActive !== false}
                          loading={togglingId === acc._id}
                          onChange={(val) => handleToggleActive(acc, val)}
                          activeText="Active Login"
                          inactiveText="Suspended"
                        />
                        <span className="text-[10px] text-[#8FA6D1] font-medium">
                          Signs in via /login → /outlet
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            /* Create / Edit Form View */
            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0" noValidate>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3A5BA0] hover:text-[#14295A]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to accounts list</span>
                </button>

                <FormField label="Assigned kitchen outlet" htmlFor="acc-outlet" required error={fieldErrors.outletId}>
                  <select
                    id="acc-outlet"
                    value={formData.outletId}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, outletId: undefined }));
                      setFormData((prev) => ({ ...prev, outletId: e.target.value }));
                    }}
                    className="w-full h-11 px-3 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm font-semibold text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                  >
                    <option value="">Select outlet branch...</option>
                    {outlets.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name} ({o.city})
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Manager full name" htmlFor="acc-name" required error={fieldErrors.name}>
                  <input
                    id="acc-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      setFormData((prev) => ({ ...prev, name: e.target.value }));
                    }}
                    placeholder="e.g. Bandra Kitchen Manager"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                  />
                </FormField>

                <FormField label="Login email" htmlFor="acc-email" required error={fieldErrors.email}>
                  <input
                    id="acc-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      setFormData((prev) => ({ ...prev, email: e.target.value }));
                    }}
                    placeholder="bandra@dreambubbles.com"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                  />
                </FormField>

                <FormField label="Contact phone" htmlFor="acc-phone" error={fieldErrors.phone}>
                  <input
                    id="acc-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="+91 98201 23456"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                  />
                </FormField>

                <FormField
                  label={editingAccount ? 'Reset password (optional)' : 'Password'}
                  htmlFor="acc-password"
                  required={!editingAccount}
                  error={fieldErrors.password}
                  hint={
                    editingAccount
                      ? 'Leave blank to keep existing password. Minimum 6 characters if changing.'
                      : 'Minimum 6 characters.'
                  }
                >
                  <input
                    id="acc-password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      setFormData((prev) => ({ ...prev, password: e.target.value }));
                    }}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                  />
                </FormField>

                <div className="p-3.5 rounded-xl bg-[#F3EADB] border border-[#E2D3B8]">
                  <StatusToggle
                    checked={Boolean(formData.isActive)}
                    onChange={(val) => setFormData((prev) => ({ ...prev, isActive: val }))}
                    label="Account active (can sign in to Outlet Portal)"
                  />
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#F3EADB] border-t border-[#E2D3B8] flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setViewMode('list')}
                  className="px-4 py-2 rounded-lg border border-[#E2D3B8] bg-[#FBF7EF] text-[#14295A] font-semibold text-xs hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-55"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                  <span>{saving ? 'Saving...' : editingAccount ? 'Save Account' : 'Create Account'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Outlet Login"
        itemName={deleteTarget?.email || ''}
        description="This manager will immediately lose access to the Outlet Portal. The outlet branch itself will not be affected."
        confirmLabel="Remove Login"
        loading={deleting}
      />
    </>
  );
}
