import React, { useState, useEffect, useCallback } from 'react';
import {
  Store,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Save,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import { FormField, StatusToggle } from '../admin/shared';
import {
  hasOutletLocation,
  getGoogleMapsSearchUrl,
  getGoogleMapsEmbedUrl,
  normalizeIndianWhatsApp,
} from '../../utils/outletLinks';
import { useOutletPortal } from './OutletLayout';

export default function OutletSettings() {
  const { toast } = useToast();
  const {
    activeOutlet,
    outletId,
    outletParams,
    setActiveOutlet,
    refreshOutletContext,
  } = useOutletPortal();

  const [profile, setProfile] = useState(activeOutlet || null);
  const [formData, setFormData] = useState({
    isActive: true,
    openingHours: '',
    phone: '',
    whatsappNumber: '',
    tags: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const populateForm = (data) => {
    if (!data) return;
    setProfile(data);
    setFormData({
      isActive: data.isActive !== false,
      openingHours: data.openingHours || '',
      phone: data.phone || '',
      whatsappNumber: normalizeIndianWhatsApp(data.whatsappNumber || ''),
      tags: Array.isArray(data.tags) ? data.tags.join(', ') : '',
    });
  };

  const fetchProfile = useCallback(async () => {
    if (!outletId) return;
    try {
      setLoading(true);
      const res = await api.getOutletProfile(outletParams);
      if (res.success && res.data) {
        populateForm(res.data);
        setActiveOutlet(res.data);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load outlet settings.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outletId]);

  useEffect(() => {
    if (activeOutlet && !profile) {
      populateForm(activeOutlet);
    }
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchProfile]);

  const validate = () => {
    const errs = {};
    if (!formData.openingHours.trim() || formData.openingHours.trim().length < 3) {
      errs.openingHours = 'Please enter operating hours.';
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 7) {
      errs.phone = 'Please enter a valid hotline phone number.';
    }
    if (!formData.whatsappNumber.trim() || formData.whatsappNumber.trim().length < 7) {
      errs.whatsappNumber = 'Please enter a valid WhatsApp order number.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      setFieldErrors({});

      const payload = {
        isActive: Boolean(formData.isActive),
        openingHours: formData.openingHours.trim(),
        phone: formData.phone.trim(),
        whatsappNumber: normalizeIndianWhatsApp(formData.whatsappNumber),
        tags: formData.tags
          ? formData.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      };

      const res = await api.updateOutletProfile(payload, outletParams);
      if (res.success && res.data) {
        populateForm(res.data);
        setActiveOutlet(res.data);
        toast.success('Branch status and contact settings saved.');
        refreshOutletContext();
      }
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      toast.error(err.message || 'Could not update branch settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="flex items-center justify-center py-20 gap-2 text-[#DCE4F3]">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <span className="text-xs font-semibold">Loading branch settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Outlet Status &amp; Settings
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Control open/closed status, operating hours, and direct order hotlines for{' '}
            <strong className="text-[#14295A]">{profile?.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfile}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#FBF7EF] text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Editable Operations Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-[#FBF7EF] text-[#14295A] p-5 sm:p-6 rounded-card border border-[#E2D3B8] shadow-card space-y-4"
        >
          <div className="p-4 rounded-xl bg-[#F3EADB] border border-[#E2D3B8] flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#14295A]">Storefront Ordering Status</div>
              <p className="text-[11px] text-[#3A5BA0] mt-0.5">
                Pause orders immediately if the kitchen is temporarily closed or at capacity.
              </p>
            </div>
            <StatusToggle
              checked={Boolean(formData.isActive)}
              onChange={(val) => setFormData((p) => ({ ...p, isActive: val }))}
              activeText="Open"
              inactiveText="Paused"
            />
          </div>

          <FormField
            label="Opening hours"
            htmlFor="outlet-hours"
            required
            error={fieldErrors.openingHours}
          >
            <div className="relative">
              <Clock className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="outlet-hours"
                type="text"
                value={formData.openingHours}
                onChange={(e) => {
                  setFieldErrors((p) => ({ ...p, openingHours: undefined }));
                  setFormData((p) => ({ ...p, openingHours: e.target.value }));
                }}
                placeholder="10:00 AM - 11:30 PM"
                className="w-full h-11 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
              />
            </div>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField
              label="Direct call hotline"
              htmlFor="outlet-phone"
              required
              error={fieldErrors.phone}
            >
              <div className="relative">
                <Phone className="w-4 h-4 text-[#3A5BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="outlet-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, phone: undefined }));
                    setFormData((p) => ({ ...p, phone: e.target.value }));
                  }}
                  placeholder="+919820123456"
                  className="w-full h-11 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                />
              </div>
            </FormField>

            <FormField
              label="WhatsApp order number"
              htmlFor="outlet-wa"
              required
              error={fieldErrors.whatsappNumber}
              hint="10-digit numbers normalize to +91XXXXXXXXXX"
            >
              <div className="relative">
                <MessageCircle className="w-4 h-4 text-[#3F7D5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="outlet-wa"
                  type="tel"
                  value={formData.whatsappNumber}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, whatsappNumber: undefined }));
                    setFormData((p) => ({ ...p, whatsappNumber: e.target.value }));
                  }}
                  onBlur={(e) =>
                    setFormData((p) => ({
                      ...p,
                      whatsappNumber: normalizeIndianWhatsApp(e.target.value),
                    }))
                  }
                  placeholder="+919820123456"
                  className="w-full h-11 pl-10 pr-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
                />
              </div>
            </FormField>
          </div>

          <FormField
            label="Branch highlights / tags (comma separated)"
            htmlFor="outlet-tags"
            hint="Displayed to customers on your outlet card."
          >
            <input
              id="outlet-tags"
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData((p) => ({ ...p, tags: e.target.value }))}
              placeholder="Outdoor Seating, Free WiFi, Quick Pickup"
              className="w-full h-11 px-3.5 rounded-[10px] bg-[#F3EADB] border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] focus:border-[#C9A24A] focus:outline-none"
            />
          </FormField>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-55"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Saving...' : 'Save Branch Settings'}</span>
            </button>
          </div>
        </form>

        {/* Read-only HQ Store Identity & Location */}
        <div className="lg:col-span-5 bg-[#FBF7EF] text-[#14295A] p-5 sm:p-6 rounded-card border border-[#E2D3B8] shadow-card space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E2D3B8]">
            <Store className="w-4 h-4 text-[#9C7A2E]" />
            <h2 className="text-sm font-bold text-[#14295A] font-heading">
              Branch Identity (HQ Managed)
            </h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#3A5BA0]">Branch Name</span>
              <div className="font-bold text-[#14295A] text-sm font-heading">{profile?.name}</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#3A5BA0]">Branch Code</span>
                <div className="font-mono font-bold text-[#14295A]">
                  {profile?.code || 'N/A'}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-[#3A5BA0]">City</span>
                <div className="font-bold text-[#14295A]">{profile?.city}</div>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-[#3A5BA0]">Street Address</span>
              <div className="text-[#14295A] leading-relaxed mt-0.5">{profile?.address}</div>
            </div>

            {hasOutletLocation(profile) && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-[#3A5BA0] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#9C7A2E]" />
                    <span>Pinned Location</span>
                  </span>
                  <a
                    href={getGoogleMapsSearchUrl(profile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1F3D7A] hover:text-[#9C7A2E]"
                  >
                    <span>Open Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <iframe
                  title="Branch location map"
                  src={getGoogleMapsEmbedUrl(profile.location.lat, profile.location.lng)}
                  className="w-full h-44 rounded-xl border border-[#E2D3B8] bg-[#F3EADB]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}

            <p className="text-[11px] text-[#3A5BA0] bg-[#F3EADB] p-3 rounded-lg border border-[#E2D3B8]">
              To update branch name, address, or GPS coordinates, please contact an Operations Admin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
