import React, { useState, useEffect } from 'react';
import {
  Boxes,
  AlertTriangle,
  CheckCircle,
  Save,
  RefreshCw,
  Search,
  Filter,
  Layers,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import api from '../../api/apiClient';

export default function InventoryManagement() {
  const [inventory, setInventory] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [selectedOutletId, setSelectedOutletId] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [savingBatch, setSavingBatch] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [modifiedItems, setModifiedItems] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const outletRes = await api.getOutlets();
      if (outletRes.success && outletRes.data.length > 0) {
        setOutlets(outletRes.data);
        if (!selectedOutletId) {
          setSelectedOutletId(outletRes.data[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    if (!selectedOutletId) return;
    try {
      setLoading(true);
      const res = await api.getInventory({
        outletId: selectedOutletId,
        lowStockOnly: lowStockOnly ? 'true' : 'false',
        search: searchTerm,
      });
      if (res.success) {
        setInventory(res.data);
        setModifiedItems({});
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [selectedOutletId, lowStockOnly, searchTerm]);

  const handleStockChange = (item, newQuantity) => {
    const qty = Math.max(0, parseInt(newQuantity, 10) || 0);
    const isOut = qty === 0;

    setModifiedItems((prev) => ({
      ...prev,
      [item._id]: {
        ...prev[item._id],
        id: item._id,
        stockQuantity: qty,
        isOutOfStock: isOut,
      },
    }));

    setInventory((prev) =>
      prev.map((row) =>
        row._id === item._id ? { ...row, stockQuantity: qty, isOutOfStock: isOut } : row
      )
    );
  };

  const handleToggleOutOfStock = (item) => {
    const currentOut = modifiedItems[item._id]?.isOutOfStock ?? item.isOutOfStock;
    const newOut = !currentOut;

    setModifiedItems((prev) => ({
      ...prev,
      [item._id]: {
        ...prev[item._id],
        id: item._id,
        stockQuantity: newOut ? 0 : (item.stockQuantity || 20),
        isOutOfStock: newOut,
      },
    }));

    setInventory((prev) =>
      prev.map((row) =>
        row._id === item._id
          ? {
              ...row,
              isOutOfStock: newOut,
              stockQuantity: newOut ? 0 : (row.stockQuantity || 20),
            }
          : row
      )
    );
  };

  const handleSaveAll = async () => {
    const updates = Object.values(modifiedItems);
    if (updates.length === 0) return;

    try {
      setSavingBatch(true);
      await api.batchUpdateInventory(updates);
      setFeedbackMsg(`Successfully saved stock for ${updates.length} items!`);
      setModifiedItems({});
      setTimeout(() => setFeedbackMsg(''), 4000);
      fetchInventory();
    } catch (err) {
      alert(err.message || 'Failed to save inventory updates.');
    } finally {
      setSavingBatch(false);
    }
  };

  const handleSyncInventory = async () => {
    try {
      setSyncing(true);
      const res = await api.syncInventory();
      alert(res.message);
      fetchInventory();
    } catch (err) {
      alert(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const modifiedCount = Object.keys(modifiedItems).length;

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-16 sm:pb-0">
      
      {/* Header - Solid Surface Card */}
      <div className="bg-[#F6F4EE] text-[#0F1E3D] p-5 rounded-card border border-[#8FA6D1]/40 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
            Inventory Management
          </h1>
          <p className="text-xs text-[#3A5BA0] mt-0.5">
            Monitor and adjust stock levels per outlet in real-time. Changes instantly reflect on the customer ordering portal.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleSyncInventory}
            disabled={syncing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#8FA6D1] text-xs font-semibold text-[#14295A] hover:bg-[#DCE4F3] shadow-xs"
          >
            <Layers className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync Catalog</span>
          </button>

          {modifiedCount > 0 && (
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={savingBatch}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3F7D5C] hover:bg-[#326449] text-white font-semibold text-xs transition-colors shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Save ({modifiedCount}) Changes</span>
            </button>
          )}
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3 bg-[#3F7D5C]/15 border border-[#3F7D5C]/30 text-xs font-bold text-[#3F7D5C] rounded-card flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-[#3F7D5C] shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Outlet Selector & Toolbar - Solid Surface Card */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#F6F4EE] text-[#0F1E3D] p-4 rounded-card border border-[#8FA6D1]/40 shadow-card">
        
        {/* Outlet Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#14295A] whitespace-nowrap">
            Kitchen:
          </span>
          <select
            value={selectedOutletId}
            onChange={(e) => setSelectedOutletId(e.target.value)}
            className="w-full sm:w-auto bg-white border border-[#8FA6D1] font-bold text-xs rounded-lg px-3 py-2 text-[#0F1E3D] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
          >
            {outlets.map((outlet) => (
              <option key={outlet._id} value={outlet._id}>
                {outlet.name} ({outlet.city})
              </option>
            ))}
          </select>
        </div>

        {/* Search & Low Stock Toggle */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-[#8FA6D1] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search product..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white border border-[#8FA6D1] text-xs text-[#0F1E3D] placeholder-[#8FA6D1] focus:ring-1 focus:ring-[#1F3D7A] focus:border-[#1F3D7A] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 border whitespace-nowrap shrink-0 ${
              lowStockOnly
                ? 'bg-[#D9744A]/15 text-[#D9744A] border-[#D9744A]/40'
                : 'bg-white text-[#14295A] border-[#8FA6D1] hover:bg-[#DCE4F3]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D9744A]" />
            <span className="hidden sm:inline">Low Stock Warnings</span>
            <span className="sm:hidden">Low Stock</span>
          </button>
        </div>

      </div>

      {/* Mobile Inventory Cards View */}
      <div className="block sm:hidden space-y-3">
        {loading ? (
          <div className="text-center py-12 text-[#DCE4F3] text-xs">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#DCE4F3] mb-1" />
            Loading stock records...
          </div>
        ) : inventory.length === 0 ? (
          <div className="text-center py-8 text-[#3A5BA0] bg-[#F6F4EE] rounded-card border border-[#8FA6D1]/40 p-4 text-xs space-y-1 font-heading">
            <Boxes className="w-8 h-8 text-[#8FA6D1] mx-auto" />
            <p>No inventory records found.</p>
          </div>
        ) : (
          inventory.map((item) => {
            const p = item.product;
            const currentStock = item.stockQuantity;
            const isOut = item.isOutOfStock || currentStock <= 0;
            const isLow = !isOut && currentStock <= item.lowStockThreshold;

            return (
              <div
                key={item._id}
                className="bg-[#F6F4EE] text-[#0F1E3D] p-3.5 rounded-card border border-[#8FA6D1]/40 shadow-card space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-12 h-12 rounded-lg object-cover border border-[#8FA6D1]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-[#14295A] truncate font-heading">{p.name}</div>
                    <div className="text-[10px] text-[#3A5BA0]">₹{p.price} • Alert at {item.lowStockThreshold}</div>
                  </div>
                  {isOut ? (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30">
                      Sold Out
                    </span>
                  ) : isLow ? (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#D9744A]/15 text-[#D9744A] border border-[#D9744A]/30">
                      Low Stock
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30">
                      In Stock
                    </span>
                  )}
                </div>

                {/* Stock Controls */}
                <div className="flex items-center justify-between pt-1 border-t border-[#8FA6D1]/30">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock - 5)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#8FA6D1] text-[#14295A] font-bold text-[10px]"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock - 1)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#8FA6D1] text-[#14295A] font-bold text-[10px]"
                    >
                      -1
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={currentStock}
                      onChange={(e) => handleStockChange(item, e.target.value)}
                      className="w-14 px-1.5 py-1 text-center rounded-lg bg-white border border-[#8FA6D1] font-bold text-xs text-[#0F1E3D]"
                    />
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock + 1)}
                      className="px-2 py-1 rounded-lg bg-[#DCE4F3] text-[#14295A] font-bold text-[10px] border border-[#8FA6D1]"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStockChange(item, currentStock + 5)}
                      className="px-2 py-1 rounded-lg bg-[#DCE4F3] text-[#14295A] font-bold text-[10px] border border-[#8FA6D1]"
                    >
                      +5
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleOutOfStock(item)}
                    className={`px-2 py-1 rounded-lg text-[9px] font-bold border ${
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
      <div className="hidden sm:block bg-[#F6F4EE] text-[#0F1E3D] rounded-card border border-[#8FA6D1]/40 shadow-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-[#DCE4F3] gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#DCE4F3]" />
            <span className="text-xs font-semibold">Loading outlet inventory...</span>
          </div>
        ) : inventory.length === 0 ? (
          <div className="text-center py-16 text-[#3A5BA0] text-xs space-y-2 font-heading">
            <Boxes className="w-8 h-8 text-[#8FA6D1] mx-auto" />
            <p>No inventory records found for this outlet.</p>
            <button
              onClick={handleSyncInventory}
              className="text-[#1F3D7A] font-bold hover:underline"
            >
              Click here to sync inventory with all products
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#DCE4F3]/70 text-[#14295A] uppercase tracking-wider font-bold border-b border-[#8FA6D1]/40">
                <tr>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Current Stock</th>
                  <th className="px-6 py-4">Adjust Stock (+ / -)</th>
                  <th className="px-6 py-4">Status Indicator</th>
                  <th className="px-6 py-4 text-right">Out of Stock Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8FA6D1]/20">
                {inventory.map((item) => {
                  const p = item.product;
                  const isModified = !!modifiedItems[item._id];
                  const currentStock = item.stockQuantity;
                  const isOut = item.isOutOfStock || currentStock <= 0;
                  const isLow = !isOut && currentStock <= item.lowStockThreshold;

                  return (
                    <tr
                      key={item._id}
                      className={`transition-colors ${
                        isModified ? 'bg-[#D9744A]/10' : 'hover:bg-[#DCE4F3]/30'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover border border-[#8FA6D1]"
                          />
                          <div>
                            <div className="font-bold text-[#14295A] text-sm font-heading">{p.name}</div>
                            <span className="text-[10px] text-[#3A5BA0] font-medium">
                              Threshold: {item.lowStockThreshold} units
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-bold text-[#14295A] font-heading">
                        ₹{p.price}
                      </td>

                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min="0"
                          value={currentStock}
                          onChange={(e) => handleStockChange(item, e.target.value)}
                          className="w-20 px-3 py-1.5 rounded-lg bg-white border border-[#8FA6D1] font-bold text-[#14295A] text-xs focus:ring-1 focus:ring-[#1F3D7A]"
                        />
                      </td>

                      {/* Quick Adjust Buttons */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStockChange(item, currentStock - 10)}
                            className="px-2 py-1 rounded-lg bg-white border border-[#8FA6D1] hover:bg-[#DCE4F3] text-[#14295A] font-bold text-[10px]"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStockChange(item, currentStock - 1)}
                            className="px-2 py-1 rounded-lg bg-white border border-[#8FA6D1] hover:bg-[#DCE4F3] text-[#14295A] font-bold text-[10px]"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStockChange(item, currentStock + 1)}
                            className="px-2 py-1 rounded-lg bg-[#DCE4F3] hover:bg-[#DCE4F3]/80 text-[#14295A] font-bold text-[10px] border border-[#8FA6D1]"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStockChange(item, currentStock + 10)}
                            className="px-2 py-1 rounded-lg bg-[#DCE4F3] hover:bg-[#DCE4F3]/80 text-[#14295A] font-bold text-[10px] border border-[#8FA6D1]"
                          >
                            +10
                          </button>
                        </div>
                      </td>

                      {/* Status indicator */}
                      <td className="px-6 py-4">
                        {isOut ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#B5443A]/15 text-[#B5443A] border border-[#B5443A]/30">
                            Sold Out
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D9744A]/15 text-[#D9744A] border border-[#D9744A]/30 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#3F7D5C]/15 text-[#3F7D5C] border border-[#3F7D5C]/30">
                            In Stock
                          </span>
                        )}
                      </td>

                      {/* Manual Out of Stock Toggle */}
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleOutOfStock(item)}
                          className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                            item.isOutOfStock
                              ? 'bg-[#3F7D5C]/15 text-[#3F7D5C] border-[#3F7D5C]/30 hover:bg-[#3F7D5C]/25'
                              : 'bg-white text-[#14295A] border-[#8FA6D1] hover:bg-[#DCE4F3]'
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

    </div>
  );
}
