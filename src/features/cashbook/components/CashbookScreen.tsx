import React, { useState } from 'react';
import {
  CashbookCategory,
  CashbookEntry,
  CashbookEntryType,
  CustomerEntity,
} from '../../../shared/types';
import { AppLanguage, loc, formatPartyName } from '../../../shared/utils/localeStrings';
import { useCashbook, CashbookDateRange } from '../hooks/useCashbook';
import { CashbookEntryModal } from './CashbookEntryModal';
import { CountUp } from '../../../shared/components/motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Smartphone,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  Download,
  Pencil,
  Trash2,
  BookOpen,
} from 'lucide-react';

import { GoogleAdBanner } from '../../../shared/components/GoogleAdBanner';

interface CashbookScreenProps {
  userId: string;
  customers: CustomerEntity[];
  language: AppLanguage;
  isPro?: boolean;
}

const CATEGORY_LABELS: Record<CashbookCategory, { gu: string; hi: string; en: string }> = {
  SALES: { gu: 'રોકડ વેચાણ', hi: 'दैनिक बिक्री', en: 'Daily Sales' },
  COLLECTION: { gu: 'ઉઘરાણી જમા', hi: 'वसूली प्राप्त', en: 'Collection' },
  PURCHASE: { gu: 'માલ ખરીદી', hi: 'माल खरीदी', en: 'Stock Purchase' },
  SHOP_EXPENSE: { gu: 'દુકાન ખર્ચ', hi: 'दुकान खर्च', en: 'Shop Expense' },
  TRANSPORT: { gu: 'ભાડું / ટ્રાન્સપોર્ટ', hi: 'भाड़ा / ट्रांसपोर्ट', en: 'Transport' },
  SALARY: { gu: 'પગાર / મજૂરી', hi: 'वेतन / मजदूरी', en: 'Staff Salary' },
  RENT_BILL: { gu: 'ભાડું / લાઈટ બિલ', hi: 'किराया / बिल', en: 'Rent & Utility' },
  OTHER: { gu: 'અન્ય હિસાબ', hi: 'अन्य', en: 'Other' },
};

export const CashbookScreen: React.FC<CashbookScreenProps> = ({
  userId,
  customers,
  language,
  isPro = false,
}) => {
  const {
    entries,
    summary,
    dateRange,
    selectedDate,
    typeFilter,
    modeFilter,
    searchQuery,
    setTypeFilter,
    setModeFilter,
    setSearchQuery,
    selectDateRange,
    setCustomDate,
    stepDate,
    addEntry,
    updateEntry,
    deleteEntry,
  } = useCashbook(userId);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<CashbookEntryType>('AAVAK');
  const [editingEntry, setEditingEntry] = useState<CashbookEntry | null>(null);

  const openAddModal = (entryType: CashbookEntryType) => {
    setEditingEntry(null);
    setModalType(entryType);
    setModalOpen(true);
  };

  const openEditModal = (entry: CashbookEntry) => {
    setEditingEntry(entry);
    setModalType(entry.type);
    setModalOpen(true);
  };

  const handleExportCsv = () => {
    let csv = 'Date,Time,Type,Category,Party,Payment Mode,Amount (INR),Description\n';
    entries.forEach(e => {
      const safeDesc = (e.description || '').replace(/"/g, '""');
      const safeParty = (e.partyName || '').replace(/"/g, '""');
      csv += `"${e.date}","${e.time}","${e.type}","${e.category}","${safeParty}","${e.paymentMode}",${e.amount},"${safeDesc}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ugharani_aavak_javak_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const dateTabs: { key: CashbookDateRange; gu: string; hi: string; en: string }[] = [
    { key: 'today', gu: 'આજ', hi: 'आज', en: 'Today' },
    { key: 'yesterday', gu: 'ગઈકાલ', hi: 'कल', en: 'Yesterday' },
    { key: 'month', gu: 'આ મહિનો', hi: 'इस महीने', en: 'This Month' },
    { key: 'all', gu: 'બધો હિસાબ', hi: 'सभी', en: 'All Time' },
  ];

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Authentic Khatabook Deep Blue Cashbook Summary Shelf */}
      <div className="bg-[#1155CC] rounded-lg p-3 sm:p-4 shadow-xs">
        <div className="bg-white rounded-md border border-blue-950/10 overflow-hidden">
          <div className="grid grid-cols-3 divide-x divide-slate-200">
            {/* Aavak (IN) */}
            <button
              type="button"
              onClick={() => setTypeFilter(typeFilter === 'AAVAK' ? 'ALL' : 'AAVAK')}
              className={`p-3 sm:p-4 text-left transition-colors ${
                typeFilter === 'AAVAK' ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
              }`}
            >
              <span className="text-[11px] font-bold text-slate-500 block truncate">
                {loc(language, 'આવક (IN)', 'आवक (IN)', 'Cash In')}
              </span>
              <CountUp
                value={summary.periodAavak}
                prefix="₹"
                className="text-base sm:text-2xl font-extrabold text-[#15803D] tabular-nums block mt-0.5 truncate"
              />
            </button>

            {/* Javak (OUT) */}
            <button
              type="button"
              onClick={() => setTypeFilter(typeFilter === 'JAVAK' ? 'ALL' : 'JAVAK')}
              className={`p-3 sm:p-4 text-left transition-colors ${
                typeFilter === 'JAVAK' ? 'bg-rose-50/70' : 'hover:bg-slate-50'
              }`}
            >
              <span className="text-[11px] font-bold text-slate-500 block truncate">
                {loc(language, 'જાવક (OUT)', 'जावक (OUT)', 'Cash Out')}
              </span>
              <CountUp
                value={summary.periodJavak}
                prefix="₹"
                className="text-base sm:text-2xl font-extrabold text-[#D92D20] tabular-nums block mt-0.5 truncate"
              />
            </button>

            {/* Net Balance */}
            <div className="p-3 sm:p-4 text-left">
              <span className="text-[11px] font-bold text-slate-500 block truncate">
                {loc(language, 'સિલક (Net)', 'शेष (Net)', 'Net Balance')}
              </span>
              <CountUp
                value={summary.periodNet}
                showPlusSign
                className={`text-base sm:text-2xl font-extrabold tabular-nums block mt-0.5 truncate ${
                  summary.periodNet >= 0 ? 'text-[#1155CC]' : 'text-[#D92D20]'
                }`}
              />
            </div>
          </div>

          {/* Cash in Hand vs Online / UPI Split Strip */}
          <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Banknote className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>{loc(language, 'રોકડ:', 'नकद:', 'Cash:')}</span>
                <strong className="text-slate-900">
                  ₹{summary.overallCashBalance.toLocaleString('en-IN')}
                </strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                <span>UPI:</span>
                <strong className="text-slate-900">
                  ₹{summary.overallOnlineBalance.toLocaleString('en-IN')}
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="text-[11px] font-bold text-[#1155CC] hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{loc(language, 'CSV રિપોર્ટ', 'CSV रिपोर्ट', 'Export CSV')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Khatabook Action Bar: + IN & - OUT */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => openAddModal('AAVAK')}
          className="min-h-[46px] px-3.5 rounded-md bg-[#15803D] hover:bg-emerald-700 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5 transition-all"
        >
          <ArrowDownLeft className="w-4 h-4 shrink-0" />
          <span className="truncate">{loc(language, '+ આવક (IN)', '+ आवक (IN)', '+ CASH IN')}</span>
        </button>

        <button
          type="button"
          onClick={() => openAddModal('JAVAK')}
          className="min-h-[46px] px-3.5 rounded-md bg-[#D92D20] hover:bg-red-700 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5 transition-all"
        >
          <ArrowUpRight className="w-4 h-4 shrink-0" />
          <span className="truncate">{loc(language, '- જાવક (OUT)', '- जावक (OUT)', '- CASH OUT')}</span>
        </button>
      </div>

      {/* Google Ad / Sponsored Banner */}
      <GoogleAdBanner language={language} isPro={isPro} adSlot="ugharani_cashbook_banner" />

      {/* Date Range & Day Stepper Strip */}
      <div className="bg-white rounded-lg border border-slate-200 p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {dateTabs.map(tab => {
            const active = dateRange === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => selectDateRange(tab.key)}
                className={`min-h-[36px] px-3 rounded-md text-xs font-bold whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[#1155CC] text-white border-[#1155CC]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {loc(language, tab.gu, tab.hi, tab.en)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center rounded-md overflow-hidden border border-slate-200 bg-white w-full sm:w-auto">
            <button
              type="button"
              onClick={() => stepDate(-1)}
              className="w-10 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 border-r border-slate-200 shrink-0"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <label className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 h-9 text-xs font-semibold text-slate-800 cursor-pointer min-w-0">
              <Calendar className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={e => setCustomDate(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none tabular-nums"
              />
            </label>
            <button
              type="button"
              onClick={() => stepDate(1)}
              className="w-10 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 border-l border-slate-200 shrink-0"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search & Mode Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={loc(
              language,
              'આવક-જાવક વિગત, પાર્ટી અથવા રકમ શોધો...',
              'आवक-जावक विवरण, पार्टी या राशि खोजें...',
              'Search cashbook note, party, or amount...'
            )}
            className="w-full pl-9 pr-3.5 py-2.5 bg-white rounded-md border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
          />
        </div>

        <div className="grid grid-cols-3 sm:flex items-center gap-1.5 shrink-0">
          {(['ALL', 'CASH', 'ONLINE'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => setModeFilter(mode)}
              className={`min-h-[40px] px-3 rounded-md text-xs font-bold border transition-colors whitespace-nowrap ${
                modeFilter === mode
                  ? 'bg-[#1155CC] text-white border-[#1155CC]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {mode === 'ALL'
                ? loc(language, 'બધું', 'सभी', 'All')
                : mode === 'CASH'
                ? loc(language, 'રોકડ', 'नकद', 'Cash')
                : 'UPI'}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Ledger Entries List */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between bg-[#EEF2F6]">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <BookOpen className="w-3.5 h-3.5 text-[#1155CC]" />
            <span>
              {loc(language, 'રોજમેળ વ્યવહારો', 'रोकड़ बही प्रविष्टियाँ', 'Cashbook Entries')} ({entries.length})
            </span>
          </div>
          {typeFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setTypeFilter('ALL')}
              className="text-xs font-bold text-[#1155CC] hover:underline"
            >
              {loc(language, 'બધું બતાવો', 'सभी दिखाएं', 'Show All')}
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <div className="p-8 sm:p-10 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h4 className="font-bold text-slate-800 text-sm">
              {loc(language, 'આ તારીખ માટે કોઈ આવક-જાવક નોંધ નથી', 'इस तारीख के लिए कोई एंट्री नहीं है', 'No Cashbook entries yet')}
            </h4>
            <p className="text-xs text-slate-500 mt-1 mb-4 max-w-xs mx-auto">
              {loc(language, 'ઉપરના "+ આવક" અથવા "- જાવક" બટનથી દૈનિક રોજમેળ હિસાબ શરૂ કરો.', 'ऊपर के बटन से दैनिक आवक-जावक दर्ज करें।', 'Tap + CASH IN or - CASH OUT above to record your daily sales or expenses.')}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => openAddModal('AAVAK')}
                className="min-h-[40px] px-4 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                + {loc(language, 'આવક ઉમેરો', 'आवक जोड़ें', 'Cash In')}
              </button>
              <button
                type="button"
                onClick={() => openAddModal('JAVAK')}
                className="min-h-[40px] px-4 rounded-md bg-[#D92D20] hover:bg-red-700 text-white text-xs font-bold transition-colors"
              >
                - {loc(language, 'જાવક ઉમેરો', 'जावक जोड़ें', 'Cash Out')}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {entries.map(entry => {
              const isAavak = entry.type === 'AAVAK';
              const cat = CATEGORY_LABELS[entry.category] || CATEGORY_LABELS.OTHER;

              return (
                <div
                  key={entry.id}
                  className="px-3.5 py-3 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-md shrink-0 flex items-center justify-center border ${
                        isAavak
                          ? 'bg-emerald-50 border-emerald-200 text-[#15803D]'
                          : 'bg-rose-50 border-rose-200 text-[#D92D20]'
                      }`}
                    >
                      {isAavak ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-slate-900 truncate">
                        {entry.description}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {loc(language, cat.gu, cat.hi, cat.en)}
                        </span>
                        {entry.partyName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1155CC] font-medium truncate max-w-[140px]">
                              {formatPartyName(entry.partyName, language)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          {entry.paymentMode === 'CASH' ? (
                            <Banknote className="w-3 h-3 text-slate-500" />
                          ) : (
                            <Smartphone className="w-3 h-3 text-[#1155CC]" />
                          )}
                          {entry.paymentMode === 'CASH'
                            ? loc(language, 'રોકડ', 'नकद', 'Cash')
                            : 'UPI'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {entry.date} {entry.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-sm sm:text-base font-extrabold tabular-nums block leading-tight ${
                          isAavak ? 'text-[#15803D]' : 'text-[#D92D20]'
                        }`}
                      >
                        {isAavak ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {isAavak
                          ? loc(language, 'આવક', 'आवक', 'IN')
                          : loc(language, 'જાવક', 'जावक', 'OUT')}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        className="w-9 h-9 rounded-md flex items-center justify-center text-slate-400 hover:text-[#1155CC] hover:bg-blue-50 transition-colors"
                        title="Edit entry"
                        aria-label="Edit entry"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntry(entry.id)}
                        className="w-9 h-9 rounded-md flex items-center justify-center text-slate-400 hover:text-[#D92D20] hover:bg-rose-50 transition-colors"
                        title="Delete entry"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Entry Modal */}
      <CashbookEntryModal
        isOpen={modalOpen}
        initialType={modalType}
        editingEntry={editingEntry}
        defaultDate={selectedDate}
        customers={customers}
        language={language}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
        }}
        onSave={addEntry}
        onUpdate={updateEntry}
      />
    </div>
  );
};
