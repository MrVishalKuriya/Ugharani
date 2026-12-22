import React, { useState, useMemo, useEffect } from 'react';
import { StockItem, AppLanguage } from '../../../shared/types';
import { Package, Plus, Minus, Search, AlertTriangle, Trash2, Edit3, Check, X } from 'lucide-react';
import { loc } from '../../../shared/utils/localeStrings';

interface StockBookTabProps {
  userId: string;
  language: AppLanguage;
}

const STORAGE_KEY_PREFIX = 'ugharani_stock_items_v1_';
const UNITS = ['pcs', 'kg', 'meter', 'box', 'packet', 'liter'];

function loadStock(userId: string): StockItem[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${userId || 'default'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item: any): item is StockItem =>
        Boolean(item) && typeof item.id === 'string' && typeof item.name === 'string'
    );
  } catch {
    return [];
  }
}

function saveStock(userId: string, items: StockItem[]): void {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId || 'default'}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export const StockBookTab: React.FC<StockBookTabProps> = ({ userId, language }) => {
  const [items, setItems] = useState<StockItem[]>(() => loadStock(userId));
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [salePrice, setSalePrice] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');

  useEffect(() => {
    setItems(loadStock(userId));
  }, [userId]);

  const persist = (next: StockItem[]) => {
    setItems(next);
    saveStock(userId, next);
  };

  const resetForm = () => {
    setName('');
    setSku('');
    setUnit('pcs');
    setSalePrice('');
    setPurchasePrice('');
    setQuantity('');
    setLowStockThreshold('5');
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const now = new Date().toISOString();
    const nextItem: StockItem = {
      id: editingId || `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      name: cleanName,
      sku: sku.trim().toUpperCase() || undefined,
      unit,
      salePrice: Math.max(0, Number(salePrice) || 0),
      purchasePrice: Math.max(0, Number(purchasePrice) || 0),
      quantity: Math.max(0, Number(quantity) || 0),
      lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 0),
      updatedAt: now,
    };

    if (editingId) {
      persist(items.map(i => (i.id === editingId ? nextItem : i)));
    } else {
      persist([nextItem, ...items]);
    }
    resetForm();
  };

  const handleEdit = (item: StockItem) => {
    setEditingId(item.id);
    setName(item.name);
    setSku(item.sku || '');
    setUnit(item.unit);
    setSalePrice(String(item.salePrice || ''));
    setPurchasePrice(String(item.purchasePrice || ''));
    setQuantity(String(item.quantity));
    setLowStockThreshold(String(item.lowStockThreshold));
    setIsFormOpen(true);
  };

  const adjustQty = (id: string, delta: number) => {
    const now = new Date().toISOString();
    persist(
      items.map(item =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(0, Math.round((item.quantity + delta) * 100) / 100),
              updatedAt: now,
            }
          : item
      )
    );
  };

  const handleDelete = (id: string) => {
    if (editingId === id) resetForm();
    persist(items.filter(item => item.id !== id));
  };

  const stats = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;
    let lowCount = 0;
    items.forEach(item => {
      totalUnits += item.quantity;
      totalValue += item.quantity * (item.salePrice || item.purchasePrice || 0);
      if (item.quantity <= item.lowStockThreshold) lowCount += 1;
    });
    return { totalUnits, totalValue, lowCount };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return items.filter(item => {
      if (lowStockOnly && item.quantity > item.lowStockThreshold) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.sku && item.sku.toLowerCase().includes(q))
      );
    });
  }, [items, search, lowStockOnly]);

  return (
    <div className="space-y-3.5">
      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            {loc(language, 'કુલ આઇટમ', 'कुल आइटम', 'Items')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5 block">
            {items.length}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            {loc(language, 'સ્ટોક મૂલ્ય', 'स्टॉक मूल्य', 'Stock Value')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-[#1155CC] tabular-nums mt-0.5 block">
            ₹{Math.round(stats.totalValue).toLocaleString('en-IN')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setLowStockOnly(prev => !prev)}
          className={`text-left rounded-lg border p-3 shadow-2xs transition-colors ${
            lowStockOnly
              ? 'bg-rose-50 border-rose-300'
              : 'bg-white border-slate-200 hover:border-rose-200'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
            {loc(language, 'ઓછો સ્ટોક', 'लो स्टॉक', 'Low Stock')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-rose-600 tabular-nums mt-0.5 block">
            {stats.lowCount}
          </span>
        </button>
      </div>

      {/* Search & Add Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={loc(language, 'આઇટમ અથવા SKU શોધો...', 'आइटम या SKU खोजें...', 'Search item or SKU...')}
            className="w-full pl-9 pr-3 py-2.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (isFormOpen) resetForm();
            else setIsFormOpen(true);
          }}
          className="min-h-[40px] px-4 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>
            {isFormOpen
              ? loc(language, 'બંધ કરો', 'बंद करें', 'Close')
              : loc(language, 'નવી આઇટમ ઉમેરો', 'नया आइटम जोड़ें', 'Add Item')}
          </span>
        </button>
      </div>

      {/* Add / Edit Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-lg border border-blue-200 p-4 shadow-2xs space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={loc(language, 'આઇટમનું નામ *', 'आइटम का नाम *', 'Item name *')}
              className="sm:col-span-2 px-3 py-2 rounded-md border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
            <input
              type="text"
              value={sku}
              onChange={e => setSku(e.target.value)}
              placeholder="SKU (Optional)"
              className="px-3 py-2 rounded-md border border-slate-300 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {loc(language, 'જથ્થો', 'मात्रा', 'Opening Qty')}
              </label>
              <input
                type="number"
                min={0}
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="0"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {loc(language, 'એકમ', 'इकाई', 'Unit')}
              </label>
              <select
                value={unit}
                onChange={e => setUnit(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              >
                {UNITS.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {loc(language, 'વેચાણ ભાવ ₹', 'बिक्री मूल्य ₹', 'Sale Price ₹')}
              </label>
              <input
                type="number"
                min={0}
                value={salePrice}
                onChange={e => setSalePrice(e.target.value)}
                placeholder="0"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {loc(language, 'ખરીદ ભાવ ₹', 'खरीद मूल्य ₹', 'Buy Price ₹')}
              </label>
              <input
                type="number"
                min={0}
                value={purchasePrice}
                onChange={e => setPurchasePrice(e.target.value)}
                placeholder="0"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">
                {loc(language, 'એલર્ટ લિમિટ', 'लो स्टॉक सीमा', 'Low Alert')}
              </label>
              <input
                type="number"
                min={0}
                value={lowStockThreshold}
                onChange={e => setLowStockThreshold(e.target.value)}
                placeholder="5"
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-2 rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editingId ? loc(language, 'અપડેટ કરો', 'अपडेट करें', 'Update Item') : loc(language, 'સેવ કરો', 'सेव करें', 'Save Item')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Items List */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {loc(language, 'કોઈ સ્ટોક આઇટમ નથી', 'कोई स्टॉक आइटम नहीं है', 'No stock items yet')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {loc(
                language,
                'ઉપરથી "નવી આઇટમ ઉમેરો" બટન દબાવી સ્ટોક બુક શરૂ કરો.',
                'ऊपर "नया आइटम जोड़ें" दबाकर अपनी स्टॉक बुक शुरू करें।',
                'Tap "Add Item" above to start tracking your inventory.'
              )}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map(item => {
              const isLow = item.quantity <= item.lowStockThreshold;
              return (
                <div
                  key={item.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-sm text-slate-900 truncate">{item.name}</span>
                      {item.sku && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {item.sku}
                        </span>
                      )}
                      {isLow && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3 h-3" />
                          {loc(language, 'ઓછો સ્ટોક', 'लो स्टॉक', 'Low Stock')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                      {loc(language, 'વેચાણ:', 'बिक्री:', 'Sale:')} ₹{item.salePrice.toLocaleString('en-IN')}/{item.unit}
                      {item.purchasePrice > 0 && ` · ${loc(language, 'ખરીદ:', 'खरीद:', 'Buy:')} ₹${item.purchasePrice.toLocaleString('en-IN')}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <div className="inline-flex items-center rounded-md border border-slate-200 bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, -1)}
                        aria-label="Stock Out"
                        className="w-8 h-8 flex items-center justify-center text-rose-600 hover:bg-rose-50 border-r border-slate-200"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        className={`px-3 text-xs font-extrabold tabular-nums min-w-[60px] text-center ${
                          isLow ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, 1)}
                        aria-label="Stock In"
                        className="w-8 h-8 flex items-center justify-center text-[#15803D] hover:bg-emerald-50 border-l border-slate-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="p-2 rounded-md text-slate-500 hover:text-[#1155CC] hover:bg-blue-50"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
