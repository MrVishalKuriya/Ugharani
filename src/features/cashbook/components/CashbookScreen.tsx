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
import { SpotlightCard, CountUp, MagneticButton } from '../../../shared/components/motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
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

interface CashbookScreenProps {
  userId: string;
  customers: CustomerEntity[];
  language: AppLanguage;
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
    { key: 'today', gu: 'આજ (Today)', hi: 'आज', en: 'Today' },
    { key: 'yesterday', gu: 'ગઈકાલ', hi: 'कल', en: 'Yesterday' },
    { key: 'month', gu: 'આ મહિનો', hi: 'इस महीने', en: 'This Month' },
    { key: 'all', gu: 'બધો હિસાબ', hi: 'सभी', en: 'All Time' },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top 3 Animated Khatabook Cashbook KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Aavak (Cash In) */}
        <SpotlightCard
          tone="emerald"
          interactive
          onClick={() => setTypeFilter(typeFilter === 'AAVAK' ? 'ALL' : 'AAVAK')}
          className={`rounded-lg p-4 sm:p-5 border ${
            typeFilter === 'AAVAK' ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-emerald-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>{loc(language, 'કુલ આવક (Cash In)', 'कुल आवक (Cash In)', 'Total Aavak (In)')}</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2.5">
            <CountUp
              value={summary.periodAavak}
              showPlusSign
              className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tracking-tight block"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              {loc(language, 'વેચાણ અને ઉઘરાણી આવક', 'बिक्री और वसूली आवक', 'Daily sales & collections')}
            </span>
          </div>
        </SpotlightCard>

        {/* Javak (Cash Out) */}
        <SpotlightCard
          tone="rose"
          interactive
          onClick={() => setTypeFilter(typeFilter === 'JAVAK' ? 'ALL' : 'JAVAK')}
          className={`rounded-lg p-4 sm:p-5 border ${
            typeFilter === 'JAVAK' ? 'border-rose-500 ring-1 ring-rose-500' : 'border-rose-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-rose-800">
            <span>{loc(language, 'કુલ જાવક (Cash Out)', 'कुल जावक (Cash Out)', 'Total Javak (Out)')}</span>
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2.5">
            <CountUp
              value={summary.periodJavak}
              prefix="₹"
              className="text-2xl sm:text-3xl font-extrabold text-rose-700 tracking-tight block"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              {loc(language, 'દુકાન ખર્ચ અને ખરીદી', 'दुकान खर्च और खरीदी', 'Expenses, bills & payouts')}
            </span>
          </div>
        </SpotlightCard>

        {/* Net Balance & Cash/Online Split */}
        <SpotlightCard tone="blue" className="rounded-lg p-4 sm:p-5 border border-slate-200/90">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>{loc(language, 'ચોખ્ખી સિલક (Net Balance)', 'शुद्ध शेष (Net Balance)', 'Net Cash in Hand')}</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2.5">
            <CountUp
              value={summary.periodNet}
              showPlusSign
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight block ${
                summary.periodNet >= 0 ? 'text-blue-700' : 'text-rose-700'
              }`}
            />
            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-600 tabular-nums">
              <span>
                {loc(language, 'રોકડ:', 'नकद:', 'Cash:')}{' '}
                <strong className="text-slate-900">₹{summary.overallCashBalance.toLocaleString('en-IN')}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                UPI:{' '}
                <strong className="text-slate-900">₹{summary.overallOnlineBalance.toLocaleString('en-IN')}</strong>
              </span>
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Primary Khatabook Action Bar: + Aavak & - Javak */}
      <div className="grid grid-cols-2 gap-3">
        <MagneticButton
          type="button"
          onClick={() => openAddModal('AAVAK')}
          className="h-12 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 border border-emerald-700"
        >
          <ArrowDownLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>{loc(language, '+ આવક ઉમેરો (IN)', '+ आवक जोड़ें (IN)', '+ Add Aavak (In)')}</span>
        </MagneticButton>

        <MagneticButton
          type="button"
          onClick={() => openAddModal('JAVAK')}
          className="h-12 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 border border-rose-700"
        >
          <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>{loc(language, '- જાવક ઉમેરો (OUT)', '- जावक जोड़ें (OUT)', '- Add Javak (Out)')}</span>
        </MagneticButton>
      </div>

      {/* Date Control Strip & CSV Export */}
      <div className="glass-surface rounded-lg border border-slate-200/90 p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {dateTabs.map(tab => {
            const active = dateRange === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => selectDateRange(tab.key)}
                className={`px-3 py-2 rounded-md text-xs font-bold whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {loc(language, tab.gu, tab.hi, tab.en)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center rounded-md overflow-hidden border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => stepDate(-1)}
              className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 border-r border-slate-200"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <label className="flex items-center gap-1.5 px-2.5 h-9 text-xs font-semibold text-slate-800 cursor-pointer">
              <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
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
              className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 border-l border-slate-200"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Search & Mode Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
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
            className="w-full pl-10 pr-4 py-2.5 glass-surface border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(['ALL', 'CASH', 'ONLINE'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => setModeFilter(mode)}
              className={`px-3 py-2.5 text-xs font-bold border transition-colors whitespace-nowrap ${
                modeFilter === mode
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {mode === 'ALL'
                ? loc(language, 'બધું', 'सभी', 'All Modes')
                : mode === 'CASH'
                ? loc(language, 'રોકડ', 'नकद', 'Cash')
                : 'Online / UPI'}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Ledger Entries List */}
      <div className="glass-surface border border-slate-200/90">
        <div className="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>
              {loc(language, 'રોજમેળ વ્યવહારો', 'रोकड़ बही प्रविष्टियाँ', 'Daily Cashbook Entries')}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 tabular-nums">{entries.length}</span>
          </div>
          {typeFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setTypeFilter('ALL')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              {loc(language, 'બધું બતાવો', 'सभी दिखाएं', 'Show All')}
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h4 className="font-bold text-slate-800 text-sm">
              {loc(language, 'આ તારીખ માટે કોઈ આવક-જાવક નોંધ નથી', 'इस तारीख के लिए कोई एंट्री नहीं है', 'No Aavak or Javak entries found')}
            </h4>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {loc(language, 'ઉપરના "+ આવક ઉમેરો" અથવા "- જાવક ઉમેરો" બટનથી દૈનિક હિસાબ શરૂ કરો.', 'ऊपर के बटन से दैनिक आवक-जावक दर्ज करें।', 'Record your first daily business cash-in or cash-out entry above.')}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => openAddModal('AAVAK')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                + {loc(language, 'આવક ઉમેરો', 'आवक जोड़ें', 'Add Aavak')}
              </button>
              <button
                type="button"
                onClick={() => openAddModal('JAVAK')}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                - {loc(language, 'જાવક ઉમેરો', 'जावक जोड़ें', 'Add Javak')}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/75">
            {entries.map(entry => {
              const isAavak = entry.type === 'AAVAK';
              const cat = CATEGORY_LABELS[entry.category] || CATEGORY_LABELS.OTHER;

              return (
                <div
                  key={entry.id}
                  className="px-4 py-3.5 hover:bg-blue-50/40 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-10 h-10 shrink-0 flex items-center justify-center border ${
                        isAavak
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-rose-50 border-rose-200 text-rose-700'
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
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {loc(language, cat.gu, cat.hi, cat.en)}
                        </span>
                        {entry.partyName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-700 font-medium truncate max-w-[160px]">
                              {formatPartyName(entry.partyName, language)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          {entry.paymentMode === 'CASH' ? (
                            <Banknote className="w-3 h-3 text-slate-500" />
                          ) : (
                            <Smartphone className="w-3 h-3 text-blue-600" />
                          )}
                          {entry.paymentMode === 'CASH'
                            ? loc(language, 'રોકડ', 'नकद', 'Cash')
                            : 'UPI / Online'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {entry.date} {entry.time}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-base sm:text-lg font-extrabold tabular-nums block leading-tight ${
                          isAavak ? 'text-emerald-700' : 'text-rose-700'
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

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                        title="Edit entry"
                        aria-label="Edit entry"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntry(entry.id)}
                        className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors"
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
