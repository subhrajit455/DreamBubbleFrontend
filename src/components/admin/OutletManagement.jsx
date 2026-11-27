import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Search,
  CheckCircle,
  X,
  RefreshCw,
  AlertCircle,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import api from '../../api/apiClient';
import SafeImage from '../common/SafeImage';
import ImageUploadDropzone from './ImageUploadDropzone';
import OutletAccountsDrawer from './OutletAccountsDrawer';
import {
  hasOutletLocation,
  getGoogleMapsSearchUrl,
  getGoogleMapsEmbedUrl,
  checkCityDistanceWarning,
  normalizeIndianWhatsApp,
} from '../../utils/outletLinks';

export default function OutletManagement() {
  const [outlets, setOutlets] = useState([]);
  const [outletAccounts, setOutletAccounts] = useState([]);
  const [accountsDrawerOpen, setAccountsDrawerOpen] = useState(false);
  const [accountsOutletFilter, setAccountsOutletFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    city: 'Kolkata',
    phone: '',
    whatsappNumber: '',
    mapsUrl: '',
    location: { lat: null, lng: null },
    openingHours: '10:00 AM - 11:30 PM',
    isActive: true,
    imageUrl: '',
    imageFileId: null,
    tags: 'Outdoor Seating, Free WiFi',
  });

  const [saving, setSaving] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [resolvingMap, setResolvingMap] = useState(false);
  const [mapError, setMapError] = useState('');
  const [mapResolvedUrl, setMapResolvedUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const unsavedUploadIdsRef = useRef(new Set());
  const lastResolvedInputRef = useRef('');

  const fetchOutlets = async () => {
    try {
      setLoading(true);
      const [res, accountsRes] = await Promise.all([
        api.getOutlets(),
        api.getAdminOutletUsers().catch(() => ({ success: false, data: [] })),
      ]);
      if (res.success) {
        setOutlets(res.data);
      }
      if (accountsRes?.success) {
        setOutletAccounts(accountsRes.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const refreshOutletAccounts = async () => {
    try {
      const accountsRes = await api.getAdminOutletUsers();
      if (accountsRes.success) {
        setOutletAccounts(accountsRes.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const accountsByOutletId = useMemo(() => {
    const map = {};
    outletAccounts.forEach((acc) => {
      const oid = acc.outlet?._id || acc.outlet;
      if (oid) {
        map[oid] = (map[oid] || 0) + 1;
      }
    });
    return map;
  }, [outletAccounts]);

  const openAccountsForOutlet = (outletId = 'all') => {
    setAccountsOutletFilter(outletId);
    setAccountsDrawerOpen(true);
  };

  useEffect(() => {
    fetchOutlets();
  }, []);

  const openCreateModal = () => {
    unsavedUploadIdsRef.current.clear();
    setIsImageUploading(false);
    setResolvingMap(false);
    setMapError('');
    setMapResolvedUrl('');
    lastResolvedInputRef.current = '';
    setEditingOutlet(null);
    setFormData({
      name: '',
      code: '',
      address: '',
      city: 'Kolkata',
      phone: '',
      whatsappNumber: '',
      mapsUrl: '',
      location: { lat: null, lng: null },
      openingHours: '10:00 AM - 11:30 PM',
      isActive: true,
      imageUrl: '',
      imageFileId: null,
      tags: 'Outdoor Seating, Free WiFi',
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const openEditModal = (outlet) => {
    unsavedUploadIdsRef.current.clear();
    setIsImageUploading(false);
    setResolvingMap(false);
    setMapError('');
    const existingValidLoc = hasOutletLocation(outlet);
    const existingUrl = outlet.mapsUrl || (existingValidLoc ? getGoogleMapsSearchUrl(outlet) : '');
    setMapResolvedUrl(existingValidLoc ? existingUrl : '');
    lastResolvedInputRef.current = existingValidLoc ? existingUrl : '';
    setEditingOutlet(outlet);
    setFormData({
      name: outlet.name,
      code: outlet.code || '',
      address: outlet.address,
      city: outlet.city,
      phone: outlet.phone,
      whatsappNumber: normalizeIndianWhatsApp(outlet.whatsappNumber),
      mapsUrl: existingUrl,
      location: existingValidLoc
        ? { lat: Number(outlet.location.lat), lng: Number(outlet.location.lng) }
        : { lat: null, lng: null },
      openingHours: outlet.openingHours || '10:00 AM - 11:30 PM',
      isActive: outlet.isActive !== undefined ? outlet.isActive : true,
      imageUrl: outlet.imageUrl || '',
      imageFileId: outlet.imageFileId || null,
      tags: outlet.tags ? outlet.tags.join(', ') : '',
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const handleResolveMapsLink = async (rawLink) => {
    const clean = String(rawLink || '').trim();
    if (!clean) {
      setMapError("Couldn't read a location from this link. Copy the link from Google Maps' Share button.");
      setFormData((prev) => ({ ...prev, location: { lat: null, lng: null } }));
      setMapResolvedUrl('');
      lastResolvedInputRef.current = '';
      return null;
    }

    if (
      clean === lastResolvedInputRef.current &&
      hasOutletLocation({ location: formData.location })
    ) {
      return formData.location;
    }

    try {
      setResolvingMap(true);
      setMapError('');
      const res = await api.resolveOutletMapLink(clean, formData.city);
      if (res.success && typeof res.lat === 'number' && typeof res.lng === 'number') {
        lastResolvedInputRef.current = clean;
        setMapResolvedUrl(res.resolvedUrl || clean);
        setFormData((prev) => ({
          ...prev,
          mapsUrl: clean,
          location: { lat: res.lat, lng: res.lng },
        }));
        return { lat: res.lat, lng: res.lng };
      }
      throw new Error("Couldn't read a location from this link. Copy the link from Google Maps' Share button.");
    } catch (err) {
      setMapError(
        err.message ||
          "Couldn't read a location from this link. Copy the link from Google Maps' Share button."
      );
      setMapResolvedUrl('');
      lastResolvedInputRef.current = '';
      setFormData((prev) => ({ ...prev, location: { lat: null, lng: null } }));
      return null;
    } finally {
      setResolvingMap(false);
    }
  };

  const closeModal = () => {
    const pendingIds = Array.from(unsavedUploadIdsRef.current);
    unsavedUploadIdsRef.current.clear();
    pendingIds.forEach((id) => {
      api.deleteUploadedImage(id).catch(() => {});
    });
    setIsImageUploading(false);
    setResolvingMap(false);
    setShowModal(false);
  };

  const handleSaveOutlet = async (e) => {
    e.preventDefault();
    if (isImageUploading || resolvingMap) return;
    try {
      setSaving(true);
      setErrorMsg('');

      let resolvedCoords = formData.location;
      if (
        !hasOutletLocation({ location: resolvedCoords }) ||
        formData.mapsUrl.trim() !== lastResolvedInputRef.current
      ) {
        resolvedCoords = await handleResolveMapsLink(formData.mapsUrl);
        if (!resolvedCoords) {
          setSaving(false);
          return;
        }
      }

      const tagsArray = formData.tags
        ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      const normalizedWhatsApp = normalizeIndianWhatsApp(formData.whatsappNumber);

      const payload = {
        ...formData,
        whatsappNumber: normalizedWhatsApp,
        mapsUrl: formData.mapsUrl.trim(),
        tags: tagsArray,
        location: {
          lat: Number(resolvedCoords.lat),
          lng: Number(resolvedCoords.lng),
        },
      };

      if (editingOutlet) {
        await api.updateOutlet(editingOutlet._id, payload);
      } else {
        await api.createOutlet(payload);
      }

      unsavedUploadIdsRef.current.clear();
      setShowModal(false);
      fetchOutlets();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save outlet.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOutlet = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete outlet "${name}"? This will also remove its inventory records.`)) {
      try {
        await api.deleteOutlet(id);
        fetchOutlets();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleToggleActive = async (outlet) => {
    try {
      await api.updateOutlet(outlet._id, { isActive: !outlet.isActive });
      fetchOutlets();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredOutlets = outlets.filter((o) => {
    const q = searchTerm.toLowerCase();
    return (
      o.name.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto">
      
      {/* Header - Solid Surface Card */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] p-5 rounded-card border border-[#8FA6D1]/40 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Outlet Management
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Manage physical store locations, contact hotlines, WhatsApp numbers, and operating hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openAccountsForOutlet('all')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] border border-[#E2D3B8] font-bold text-xs transition-colors shadow-xs"
          >
            <KeyRound className="w-4 h-4 text-[#9C7A2E]" />
            <span>Outlet Logins ({outletAccounts.length})</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3D7A] hover:bg-[#3A5BA0] text-[#F6F4EE] font-semibold text-xs transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Outlet</span>
          </button>
        </div>
      </div>

      {/* Search and Filters - Solid Surface Card */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] p-4 rounded-card border border-[#8FA6D1]/40 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[#8FA6D1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search outlets by name, city..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] placeholder-[#8FA6D1] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          />
        </div>

        <span className="text-[11px] text-[#3A5BA0] font-bold">
          {filteredOutlets.length} Outlets configured
        </span>
      </div>

      {/* Outlets Mobile Cards View */}
      <div className="block sm:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-[#DCE4F3] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#DCE4F3] mb-1" />
            Loading outlets...
          </div>
        ) : filteredOutlets.length === 0 ? (
          <div className="text-center py-8 text-[#3A5BA0] bg-[#F6F4EE] rounded-card border border-[#8FA6D1]/40 p-4 text-xs font-heading">
            No outlets found.
          </div>
        ) : (
          filteredOutlets.map((outlet) => (
            <div
              key={outlet._id}
              className="bg-[#F6F4EE] text-[#0F1E3D] p-4 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#8FA6D1] bg-[#F3EADB]">
                  <SafeImage
                    src={outlet.imageUrl}
                    alt={outlet.name}
                    className="w-12 h-12 object-cover"
                    iconClassName="w-5 h-5 text-[#9C7A2E]/75"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#14295A] text-xs truncate font-heading">
                    {outlet.name}
                  </div>
                  <div className="text-[10px] text-[#3A5BA0]">{outlet.city} • Code: {outlet.code || 'N/A'}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleActive(outlet)}
                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                    outlet.isActive
                      ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30'
                      : 'bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30'
                  }`}
                >
                  {outlet.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="text-[11px] text-[#0F1E3D] space-y-1 bg-white p-2.5 rounded-lg border border-[#8FA6D1]/30">
                <div className="line-clamp-2">{outlet.address}</div>
                <div className="flex items-center justify-between pt-1 text-[10px]">
                  <span className="text-[#3F7D5C] font-bold">📞 {outlet.phone}</span>
                  <span className="text-[#3F7D5C] font-bold">
                    💬 {normalizeIndianWhatsApp(outlet.whatsappNumber)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#8FA6D1]/30">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#3A5BA0]">🕒 {outlet.openingHours}</span>
                  {hasOutletLocation(outlet) ? (
                    <a
                      href={getGoogleMapsSearchUrl(outlet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in Google Maps"
                      aria-label="Open in Google Maps"
                      className="inline-flex items-center justify-center p-1 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[#1F3D7A] hover:text-[#C9A24A]"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditModal(outlet)}
                      className="text-[10px] text-[#3A5BA0] hover:text-[#14295A] underline font-medium"
                    >
                      Add location
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openAccountsForOutlet(outlet._id)}
                    className="px-2 py-1 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] text-[10px] font-bold inline-flex items-center gap-1"
                    title="Manage outlet logins"
                  >
                    <KeyRound className="w-3 h-3 text-[#9C7A2E]" />
                    <span>{accountsByOutletId[outlet._id] || 0}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(outlet)}
                    className="p-1.5 rounded-lg bg-white border border-[#8FA6D1] text-[#14295A] hover:bg-[#DCE4F3]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteOutlet(outlet._id, outlet.name)}
                    className="p-1.5 rounded-lg bg-[#B5443A]/10 text-[#B5443A] hover:bg-[#B5443A]/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Outlets Table */}
      <div className="hidden sm:block bg-[#F6F4EE] text-[#0F1E3D] rounded-card border border-[#8FA6D1]/40 shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#DCE4F3] gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#DCE4F3]" />
            <span className="text-xs font-semibold">Loading outlets...</span>
          </div>
        ) : filteredOutlets.length === 0 ? (
          <div className="text-center py-12 text-[#3A5BA0] text-xs font-heading">
            No outlets found. Add one above!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#DCE4F3]/70 text-[#14295A] uppercase tracking-wider font-bold border-b border-[#8FA6D1]/40">
                <tr>
                  <th className="px-6 py-4">Outlet Info</th>
                  <th className="px-6 py-4">City & Address</th>
                  <th className="px-6 py-4">Direct Call & WhatsApp</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8FA6D1]/20">
                {filteredOutlets.map((outlet) => (
                  <tr key={outlet._id} className="hover:bg-[#DCE4F3]/30 transition-colors">
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#8FA6D1] bg-[#F3EADB]">
                          <SafeImage
                            src={outlet.imageUrl}
                            alt={outlet.name}
                            className="w-12 h-12 object-cover"
                            iconClassName="w-5 h-5 text-[#9C7A2E]/75"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-[#14295A] text-sm font-heading">{outlet.name}</div>
                          <span className="text-[10px] font-semibold text-[#3A5BA0] uppercase tracking-wider">
                            Code: {outlet.code || 'N/A'} • {outlet.openingHours}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-bold text-[#14295A]">{outlet.city}</div>
                      <div className="text-[11px] text-[#3A5BA0] max-w-xs line-clamp-2">
                        {outlet.address}
                      </div>
                    </td>

                    <td className="px-6 py-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#0F1E3D] font-medium">
                        <Phone className="w-3.5 h-3.5 text-[#3F7D5C]" />
                        <span>{outlet.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#0F1E3D] font-medium">
                        <MessageCircle className="w-3.5 h-3.5 text-[#3F7D5C]" />
                        <span>{normalizeIndianWhatsApp(outlet.whatsappNumber)}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {hasOutletLocation(outlet) ? (
                        <a
                          href={getGoogleMapsSearchUrl(outlet)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open in Google Maps"
                          aria-label="Open in Google Maps"
                          className="inline-flex items-center justify-center p-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-[#1F3D7A] hover:text-[#C9A24A] hover:border-[#C9A24A] transition-colors"
                        >
                          <MapPin className="w-4 h-4" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openEditModal(outlet)}
                          className="text-xs text-[#3A5BA0] hover:text-[#14295A] underline font-medium"
                        >
                          Add location
                        </button>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleActive(outlet)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                          outlet.isActive
                            ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30 hover:bg-[#3F7D5C]/25'
                            : 'bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30 hover:bg-[#B5443A]/25'
                        }`}
                      >
                        {outlet.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAccountsForOutlet(outlet._id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] border border-[#E2D3B8] text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                          title="Manage outlet logins"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-[#9C7A2E]" />
                          <span>{accountsByOutletId[outlet._id] || 0}</span>
                        </button>
                        <Link
                          to={`/outlet?outletId=${outlet._id}`}
                          className="p-1.5 rounded-lg text-[#3F7D5C] hover:bg-[#3F7D5C]/15 transition-colors"
                          title="Preview Outlet Portal"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => openEditModal(outlet)}
                          className="p-1.5 rounded-lg text-[#1F3D7A] hover:bg-[#DCE4F3] transition-colors"
                          title="Edit Outlet"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteOutlet(outlet._id, outlet.name)}
                          className="p-1.5 rounded-lg text-[#B5443A] hover:bg-[#B5443A]/10 transition-colors"
                          title="Delete Outlet"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal - Solid Surface Card */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14295A]/70 backdrop-blur-xs">
          <div className="bg-[#F6F4EE] text-[#0F1E3D] rounded-card max-w-xl w-full p-5 sm:p-6 shadow-card border border-[#8FA6D1]/40 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b pb-3 border-[#8FA6D1]/30">
              <h3 className="text-base font-bold text-[#14295A] font-heading">
                {editingOutlet ? 'Edit Outlet' : 'Create New Outlet'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-[#8FA6D1] hover:text-[#14295A] hover:bg-[#DCE4F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-[#B5443A]/10 border border-[#B5443A]/30 text-xs text-[#B5443A] rounded-lg">
                ⚠️ {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveOutlet} className="space-y-3.5 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#14295A]">Outlet Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dream Bubbles - Bandra"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#14295A]">Outlet Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. DB-BND-01"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#14295A]">Phone (For Direct Calls) *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+919820123456"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="outlet-whatsapp" className="font-bold text-[#14295A]">
                    WhatsApp Number *
                  </label>
                  <input
                    id="outlet-whatsapp"
                    type="text"
                    required
                    value={formData.whatsappNumber}
                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                    onBlur={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        whatsappNumber: normalizeIndianWhatsApp(e.target.value),
                      }))
                    }
                    placeholder="+919820123456"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2D3B8] text-xs text-[#14295A] focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A] focus:outline-none"
                  />
                  <p className="text-[10px] text-[#3A5BA0]">
                    10-digit numbers automatically format to +91XXXXXXXXXX
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#14295A]">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Mumbai"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#14295A]">Opening Hours</label>
                  <input
                    type="text"
                    value={formData.openingHours}
                    onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
                    placeholder="10:00 AM - 11:30 PM"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14295A]">Full Address *</label>
                <textarea
                  required
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, shop number, landmark..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                />
              </div>

              {/* Google Maps Location Field (Required) */}
              <div className="space-y-2">
                <label htmlFor="outlet-maps-url" className="font-bold text-[#14295A] block">
                  Google Maps link *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#3A5BA0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="outlet-maps-url"
                    type="url"
                    required
                    value={formData.mapsUrl}
                    onChange={(e) => {
                      setMapError('');
                      setFormData((prev) => ({ ...prev, mapsUrl: e.target.value }));
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData?.getData('text');
                      if (pasted) {
                        setTimeout(() => handleResolveMapsLink(pasted), 0);
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value.trim()) {
                        handleResolveMapsLink(e.target.value);
                      }
                    }}
                    placeholder="https://maps.app.goo.gl/... or Google Maps place URL"
                    className="w-full pl-9 pr-9 py-2 rounded-lg bg-white border border-[#E2D3B8] text-xs text-[#14295A] focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A] focus:outline-none"
                  />
                  {resolvingMap && (
                    <RefreshCw className="w-3.5 h-3.5 text-[#9C7A2E] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                <p className="text-[11px] text-[#3A5BA0]">
                  Open the outlet in Google Maps → Share → Copy link, then paste it here
                </p>

                {mapError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-[#B5443A]/10 border border-[#B5443A]/30 text-xs text-[#B5443A] font-medium flex items-center gap-1.5"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{mapError}</span>
                  </div>
                )}

                {hasOutletLocation({ location: formData.location }) && !mapError && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#3F7D5C] flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Location found ✓</span>
                      </span>
                      {mapResolvedUrl && (
                        <a
                          href={getGoogleMapsSearchUrl({ location: formData.location })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-[#1F3D7A] hover:underline font-semibold"
                        >
                          Verify on Google Maps
                        </a>
                      )}
                    </div>

                    {checkCityDistanceWarning(
                      formData.city,
                      formData.location.lat,
                      formData.location.lng
                    ) && (
                      <div className="p-2.5 rounded-lg bg-[#C9A24A]/15 border border-[#C9A24A] text-xs text-[#9C7A2E] font-semibold flex items-start gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          {checkCityDistanceWarning(
                            formData.city,
                            formData.location.lat,
                            formData.location.lng
                          )}
                        </span>
                      </div>
                    )}

                    <iframe
                      title="Google Maps location preview"
                      src={getGoogleMapsEmbedUrl(formData.location.lat, formData.location.lng)}
                      className="w-full h-[200px] rounded-xl border border-[#E2D3B8] bg-[#F3EADB]"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#14295A] block">Outlet Image</label>
                <ImageUploadDropzone
                  imageUrl={formData.imageUrl}
                  imageFileId={formData.imageFileId}
                  folder="outlets"
                  onChange={({ imageUrl, imageFileId }) =>
                    setFormData((prev) => ({ ...prev, imageUrl, imageFileId }))
                  }
                  onUploadStateChange={setIsImageUploading}
                  onTempFileUploaded={(id) => unsavedUploadIdsRef.current.add(id)}
                  onTempFileRemoved={(id) => unsavedUploadIdsRef.current.delete(id)}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14295A]">Tags (comma separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Outdoor Seating, Free WiFi, Pet Friendly"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#1F3D7A] focus:ring-[#1F3D7A]"
                />
                <label htmlFor="isActiveToggle" className="font-bold text-[#14295A] cursor-pointer">
                  Outlet is Active and Accepting Orders
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#8FA6D1]/30">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-[#8FA6D1] text-[#14295A] font-semibold hover:bg-[#DCE4F3] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || isImageUploading || resolvingMap}
                  className="px-5 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                >
                  {resolvingMap
                    ? 'Resolving location...'
                    : isImageUploading
                    ? 'Uploading image...'
                    : saving
                    ? 'Saving...'
                    : editingOutlet
                    ? 'Update Outlet'
                    : 'Create Outlet'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      <OutletAccountsDrawer
        open={accountsDrawerOpen}
        onClose={() => setAccountsDrawerOpen(false)}
        outlets={outlets}
        accounts={outletAccounts}
        initialOutletId={accountsOutletFilter}
        onAccountsChanged={refreshOutletAccounts}
      />

    </div>
  );
}
