import React, { useState, useEffect, useCallback } from 'react';
import {
  Boxes,
  AlertTriangle,
  Save,
  RefreshCw,
  Search,
  Layers,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  X,
} from 'lucide-react';
import api from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../common/SafeImage';
import { useOutletPortal } from './OutletLayout';

export default function OutletInventory() {
  const { toast } = useToast();
  const { activeOutlet, outletId, outletParams, refreshOutletContext } = useOutletPortal();

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [modifiedItems, setModifiedItems] = useState({});
  const [savingBatch, setSavingBatch] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // CSV Bulk Upload state
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvError, setCsvError] = useState('');
  const [isApplyingCsv, setIsApplyingCsv] = useState(false);

  const fetchInventory = useCallback(async () => {
    if (!outletId) return;
    try {
      setLoading(true);
      const res = await api.getOutletInventory({
        ...outletParams,
        lowStockOnly: lowStockOnly ? 'true' : 'false',
        search: searchTerm,
      });
      if (res.success) {
        setInventory(res.data || []);
        setModifiedItems({});
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load branch inventory.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outletId, lowStockOnly, searchTerm]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const markModified = (itemId, patch) => {
    setModifiedItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        id: itemId,
        ...patch,
      },
    }));
  };

  const handleStockChange = (item, newQuantity) => {
    const qty = Math.max(0, parseInt(newQuantity, 10) || 0);
    const isOut = qty === 0;
    markModified(item._id, { stockQuantity: qty, isOutOfStock: isOut });
    setInventory((prev) =>
      prev.map((row) =>
        row._id === item._id ? { ...row, stockQuantity: qty, isOutOfStock: isOut } : row
      )
    );
  };

  const handleThresholdChange = (item, newThreshold) => {
    const threshold = Math.max(0, parseInt(newThreshold, 10) || 0);
    markModified(item._id, { lowStockThreshold: threshold });
    setInventory((prev) =>
      prev.map((row) =>
        row._id === item._id ? { ...row, lowStockThreshold: threshold } : row
      )
    );
  };

  const handleToggleOutOfStock = (item) => {
    const currentOut = item.isOutOfStock;
    const newOut = !currentOut;
    const nextQty = newOut ? 0 : item.stockQuantity > 0 ? item.stockQuantity : 25;

    markModified(item._id, {
      stockQuantity: nextQty,
      isOutOfStock: newOut,
    });

    setInventory((prev) =>
      prev.map((row) =>
        row._id === item._id
          ? { ...row, isOutOfStock: newOut, stockQuantity: nextQty }
          : row
      )
    );
  };

  const handleSaveAll = async () => {
    const updates = Object.values(modifiedItems);
    if (updates.length === 0) return;

    try {
      setSavingBatch(true);
      const res = await api.batchUpdateOutletInventory(updates, outletParams);
      toast.success(res.message || `Saved changes for ${updates.length} items.`);
      setModifiedItems({});
      await Promise.all([fetchInventory(), refreshOutletContext()]);
    } catch (err) {
      toast.error(err.message || 'Failed to save inventory updates.');
    } finally {
      setSavingBatch(false);
    }
  };

  const handleSyncCatalog = async () => {
    try {
      setSyncing(true);
      const res = await api.syncOutletInventory(outletParams);
      toast.success(res.message || 'Inventory synced.');
      await Promise.all([fetchInventory(), refreshOutletContext()]);
    } catch (err) {
      toast.error(err.message || 'Failed to sync catalog.');
    } finally {
      setSyncing(false);
    }
  };

  // Download Sample CSV template
  const handleDownloadSampleCsv = () => {
    const header = 'Product Name,Stock Quantity,Low Stock Threshold\n';
    const sampleRows = (inventory.length > 0 ? inventory : [])
      .slice(0, 10)
      .map((item) => `"${item.product?.name || 'Menu Item'}",50,10`)
      .join('\n');
    const content = header + sampleRows;
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dream_bubbles_${activeOutlet?.code || 'branch'}_stock_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Parse CSV File for Bulk Update
  const handleCsvFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvError('');
    setCsvPreview([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          setCsvError('CSV file is empty or missing data rows.');
          return;
        }

        const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase());
        const nameIdx = headers.findIndex((h) => h.includes('name') || h.includes('product') || h.includes('item'));
        const qtyIdx = headers.findIndex((h) => h.includes('stock') || h.includes('qty') || h.includes('quantity'));
        const threshIdx = headers.findIndex((h) => h.includes('threshold') || h.includes('low') || h.includes('alert'));

        if (nameIdx === -1 || qtyIdx === -1) {
          setCsvError('CSV must include "Product Name" and "Stock Quantity" column headers.');
          return;
        }

        const matches = [];
        for (let i = 1; i < lines.length; i++) {
          const rawCols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          const pName = rawCols[nameIdx] || '';
          const newQty = parseInt(rawCols[qtyIdx], 10);
          const newThresh = threshIdx !== -1 ? parseInt(rawCols[threshIdx], 10) : undefined;

          if (!pName || isNaN(newQty) || newQty < 0) continue;

          const match = inventory.find(
            (inv) =>
              inv.product?.name?.toLowerCase() === pName.toLowerCase() ||
              inv.product?.name?.toLowerCase().includes(pName.toLowerCase())
          );

          if (match) {
            matches.push({
              inventoryItem: match,
              productName: match.product?.name,
              currentStock: match.stockQuantity,
              newStock: newQty,
              currentThreshold: match.lowStockThreshold,
              newThreshold: !isNaN(newThresh) && newThresh >= 0 ? newThresh : match.lowStockThreshold,
            });
          }
        }

        if (matches.length === 0) {
          setCsvError('No matching products found in this CSV. Ensure product names match items in your catalog.');
        } else {
          setCsvPreview(matches);
        }
      } catch (err) {
        setCsvError('Failed to parse CSV file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Apply CSV updates via batch API
  const handleApplyCsvUpdates = async () => {
    if (csvPreview.length === 0) return;
    try {
      setIsApplyingCsv(true);
      const updates = csvPreview.map((m) => ({
        id: m.inventoryItem._id,
        stockQuantity: m.newStock,
        lowStockThreshold: m.newThreshold,
        isOutOfStock: m.newStock === 0,
      }));

      await api.batchUpdateOutletInventory(updates, outletParams);
      toast.success(`Successfully updated stock for ${updates.length} items from CSV!`);
      setShowCsvModal(false);
      setCsvPreview([]);
      await Promise.all([fetchInventory(), refreshOutletContext()]);
    } catch (err) {
      toast.error(err.message || 'Failed to apply CSV inventory updates.');
    } finally {
      setIsApplyingCsv(false);
    }
  };

  const modifiedCount = Object.keys(modifiedItems).length;
  const lowCount = inventory.filter(
    (r) => !r.isOutOfStock && r.stockQuantity > 0 && r.stockQuantity <= r.lowStockThreshold
  ).length;
  const outCount = inventory.filter((r) => r.isOutOfStock || r.stockQuantity <= 0).length;

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-16 sm:pb-0">
      {/* Header */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Kitchen Inventory
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Live stock for <strong className="text-[#14295A]">{activeOutlet?.name}</strong>.
            Updates reflect immediately on the customer storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCsvModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] border border-[#E2D3B8] text-xs font-bold text-[#14295A] transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Upload Stock CSV</span>
          </button>

          <button
            type="button"
            onClick={handleSyncCatalog}
            disabled={syncing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs font-bold text-[#14295A] hover:bg-[#E2D3B8]/60"
          >
            <Layers className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync Missing Items</span>
          </button>

          {modifiedCount > 0 && (
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={savingBatch}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3F7D5C] hover:bg-[#326449] text-white font-bold text-xs shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{savingBatch ? 'Saving...' : `Save (${modifiedCount}) Changes`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] font-bold">
            {inventory.length} Tracked
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#D9744A]/15 border border-[#D9744A]/30 text-[#D9744A] font-bold">
            {lowCount} Low Stock
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#B5443A]/15 border border-[#B5443A]/30 text-[#B5443A] font-bold">
            {outCount} Sold Out
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#3A5BA0] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search item or category..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setLowStockOnly((v) => !v)}
            className={`h-9 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 border whitespace-nowrap ${
              lowStockOnly
                ? 'bg-[#D9744A]/15 text-[#D9744A] border-[#D9744A]/40'
                : 'bg-white text-[#14295A] border-[#E2D3B8] hover:bg-[#F3EADB]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D9744A]" />
            <span>Low Stock Only</span>
          </button>
        </div>
      </div>

      {/* Mobile Inventory Cards */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-[#DCE4F3] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1" />
            Loading inventory...
          </div>
        ) : inventory.length === 0 ? (
          <div className="text-center py-10 bg-[#FBF7EF] text-[#3A5BA0] rounded-card border border-[#E2D3B8] p-4 text-xs space-y-2">
            <Boxes className="w-8 h-8 mx-auto text-[#9C7A2E]/70" />
            <p>No inventory records found.</p>
          </div>
        ) : (
          inventory.map((item) => {
            const p = item.product;
            const currentStock = item.stockQuantity;
            const isOut = item.isOutOfStock || currentStock <= 0;
            const isLow = !isOut && currentStock <= item.lowStockThreshold;
            const isModified = Boolean(modifiedItems[item._id]);

            return (
              <div
                key={item._id}
                className={`p-4 rounded-card border shadow-card space-y-3 ${
                  isModified
                    ? 'bg-[#FFF8E6] border-[#C9A24A]'
                    : 'bg-[#FBF7EF] border-[#E2D3B8]'
                } text-[#14295A]`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#E2D3B8] bg-[#F3EADB] shrink-0">
                    <SafeImage
                      src={p.imageUrl || p.image}
                      alt={p.name}
                      className="w-12 h-12 object-cover"
                      iconClassName="w-5 h-5 text-[#9C7A2E]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-[#14295A] truncate font-heading">
                      {p.name}
                    </div>
                    <div className="text-[10px] text-[#3A5BA0]">
                      ₹{p.price} • {p.category?.name || 'Uncategorized'}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      isOut
                        ? 'bg-[#B5443A]/15 text-[#B5443A]'
                        : isLow
                        ? 'bg-[#D9744A]/15 text-[#D9744A]'
                        : 'bg-[#3F7D5C]/15 text-[#3F7D5C]'
                    }`}
                  >
                    {isOut ? 'Sold Out' : isLow ? 'Low' : 'In Stock'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2D3B8]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock - 5)}
                      className="px-2 py-1 rounded bg-white border border-[#E2D3B8] text-[10px] font-bold"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock - 1)}
                      className="px-2 py-1 rounded bg-white border border-[#E2D3B8] text-[10px] font-bold"
                    >
                      -1
                    </button>
                    <input
                      aria-label={`Stock for ${p.name}`}
                      type="number"
                      min="0"
                      value={currentStock}
                      onChange={(e) => handleStockChange(item, e.target.value)}
                      className="w-14 px-1.5 py-1 text-center rounded bg-white border border-[#E2D3B8] font-bold text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock + 1)}
                      className="px-2 py-1 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[10px] font-bold"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock + 5)}
                      className="px-2 py-1 rounded bg-[#F3EADB] border border-[#E2D3B8] text-[10px] font-bold"
                    >
                      +5
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleOutOfStock(item)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      item.isOutOfStock
                        ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/30'
                        : 'bg-[#B5443A]/15 text-[#B5443A] border-[#B5443A]/30'
                    }`}
                  >
                    {item.isOutOfStock ? 'Set In Stock' : 'Force Out'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Inventory Table */}
      <div className="hidden md:block bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#3A5BA0] gap-2">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span className="text-xs font-semibold">Loading branch inventory...</span>
          </div>
        ) : inventory.length === 0 ? (
          <div className="text-center py-16 text-[#3A5BA0] text-xs space-y-2">
            <Boxes className="w-8 h-8 mx-auto text-[#9C7A2E]/70" />
            <p className="font-bold text-sm text-[#14295A] font-heading">
              No inventory records found
            </p>
            <button
              type="button"
              onClick={handleSyncCatalog}
              className="text-[#1F3D7A] font-bold hover:underline"
            >
              Sync catalog to create inventory entries
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3EADB] text-[#14295A] font-bold border-b border-[#E2D3B8]">
                <tr>
                  <th className="px-5 py-3.5">Menu Item</th>
                  <th className="px-5 py-3.5">Stock Qty</th>
                  <th className="px-5 py-3.5">Quick Adjust</th>
                  <th className="px-5 py-3.5">Low Alert At</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Stockout Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2D3B8]/60">
                {inventory.map((item) => {
                  const p = item.product;
                  const isModified = Boolean(modifiedItems[item._id]);
                  const currentStock = item.stockQuantity;
                  const isOut = item.isOutOfStock || currentStock <= 0;
                  const isLow = !isOut && currentStock <= item.lowStockThreshold;

                  return (
                    <tr
                      key={item._id}
                      className={`transition-colors ${
                        isModified ? 'bg-[#C9A24A]/15' : 'hover:bg-[#F3EADB]/50'
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E2D3B8] bg-[#F3EADB] shrink-0">
                            <SafeImage
                              src={p.imageUrl || p.image}
                              alt={p.name}
                              className="w-10 h-10 object-cover"
                              iconClassName="w-4 h-4 text-[#9C7A2E]"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-[#14295A] text-sm font-heading">
                              {p.name}
                            </div>
                            <div className="text-[10px] text-[#3A5BA0] flex items-center gap-1.5">
                              <span>₹{p.price}</span>
                              <span>•</span>
                              <span>{p.category?.name || 'Uncategorized'}</span>
                              {!p.isAvailable && (
                                <span className="text-[#B5443A] font-bold">(Paused by HQ)</span>
                              )}
                              {!item.isOfferedAtOutlet && (
                                <span className="text-[#9C7A2E] font-bold">(Not on branch menu)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <input
                          aria-label={`Stock quantity for ${p.name}`}
                          type="number"
                          min="0"
                          value={currentStock}
                          onChange={(e) => handleStockChange(item, e.target.value)}
                          className="w-20 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2D3B8] font-bold text-[#14295A] text-xs focus:border-[#C9A24A] focus:outline-none"
                        />
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          {[-10, -1, 1, 10].map((delta) => (
                            <button
                              key={delta}
                              type="button"
                              onClick={() => handleStockChange(item, currentStock + delta)}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${
                                delta > 0
                                  ? 'bg-[#F3EADB] hover:bg-[#E2D3B8] border-[#E2D3B8] text-[#14295A]'
                                  : 'bg-white hover:bg-[#F3EADB] border-[#E2D3B8] text-[#14295A]'
                              }`}
                            >
                              {delta > 0 ? `+${delta}` : delta}
                            </button>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <input
                          aria-label={`Low stock threshold for ${p.name}`}
                          type="number"
                          min="0"
                          value={item.lowStockThreshold}
                          onChange={(e) => handleThresholdChange(item, e.target.value)}
                          className="w-16 px-2.5 py-1.5 rounded-lg bg-white border border-[#E2D3B8] font-semibold text-[#3A5BA0] text-xs focus:border-[#C9A24A] focus:outline-none"
                        />
                      </td>

                      <td className="px-5 py-3.5">
                        {isOut ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30">
                            Sold Out
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#D9744A]/15 text-[#D9744A] border border-[#D9744A]/30 inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleOutOfStock(item)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                            item.isOutOfStock
                              ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/30 hover:bg-[#3F7D5C]/25'
                              : 'bg-white text-[#14295A] border-[#E2D3B8] hover:bg-[#F3EADB]'
                          }`}
                        >
                          {item.isOutOfStock ? 'Mark In Stock' : 'Force Out of Stock'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* CSV Bulk Upload Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#14295A]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FBF7EF] text-[#14295A] w-full max-w-xl rounded-2xl border border-[#E2D3B8] shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D3B8]">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#9C7A2E]" />
                <h3 className="font-bold text-base text-[#14295A] font-heading">
                  Bulk Upload Inventory Stock (CSV)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCsvModal(false);
                  setCsvPreview([]);
                  setCsvError('');
                }}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-[#F3EADB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#3A5BA0]">
              Upload a CSV file containing <strong>Product Name</strong> and <strong>Stock Quantity</strong>.
              Matching items in <strong className="text-[#14295A]">{activeOutlet?.name}</strong> will be updated in batch.
            </p>

            <div className="flex items-center justify-between bg-[#F3EADB] p-3 rounded-xl border border-[#E2D3B8] text-xs">
              <span className="font-semibold text-[#14295A]">Need a format template?</span>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E2D3B8] font-bold text-[#14295A] hover:bg-[#E2D3B8] shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-[#9C7A2E]" />
                <span>Download Sample Template</span>
              </button>
            </div>

            {/* File Input */}
            <div className="border-2 border-dashed border-[#C9A24A]/60 bg-white rounded-xl p-5 text-center space-y-2 hover:border-[#C9A24A] transition-colors">
              <Upload className="w-8 h-8 mx-auto text-[#9C7A2E]" />
              <div className="text-xs font-semibold text-[#14295A]">
                Click below to select a .csv file from your computer
              </div>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileChange}
                className="text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-[#14295A] file:text-white hover:file:bg-[#1F3D7A] cursor-pointer"
              />
            </div>

            {csvError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{csvError}</span>
              </div>
            )}

            {/* Matched Preview */}
            {csvPreview.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#14295A]">
                  <span className="flex items-center gap-1 text-[#3F7D5C]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{csvPreview.length} Menu Items Matched:</span>
                  </span>
                  <span className="text-[11px] text-gray-500">Previewing changes</span>
                </div>

                <div className="max-h-44 overflow-y-auto border border-[#E2D3B8] rounded-lg divide-y divide-[#E2D3B8]/60 bg-white text-xs">
                  {csvPreview.map((m, idx) => (
                    <div key={idx} className="p-2 flex items-center justify-between gap-2">
                      <span className="font-bold text-[#14295A] truncate">{m.productName}</span>
                      <div className="flex items-center gap-3 shrink-0 text-[11px]">
                        <span className="text-gray-400 line-through">Stock: {m.currentStock}</span>
                        <span className="font-bold text-[#3F7D5C]">New: {m.newStock}</span>
                        <span className="text-gray-500 font-medium">Alert: {m.newThreshold}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2D3B8]">
              <button
                type="button"
                onClick={() => {
                  setShowCsvModal(false);
                  setCsvPreview([]);
                  setCsvError('');
                }}
                className="px-4 py-2 rounded-lg border border-[#E2D3B8] text-xs font-bold text-gray-700 hover:bg-[#F3EADB]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyCsvUpdates}
                disabled={csvPreview.length === 0 || isApplyingCsv}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3F7D5C] hover:bg-[#326449] disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors"
              >
                {isApplyingCsv ? (
                  <span>Updating Stock...</span>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Apply {csvPreview.length} Stock Updates</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
