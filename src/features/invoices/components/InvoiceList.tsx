import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CustomerEntity, InvoiceEntity, UserAccount } from '../../../shared/types';
import { useInvoices } from '../hooks/useInvoices';
import { CreateInvoiceModal } from './CreateInvoiceModal';
import { InvoiceViewModal } from './InvoiceViewModal';
import { AppLanguage, loc, formatPartyName } from '../../../shared/utils/localeStrings';
import { useToast } from '../../../shared/components/Toast';
import {
  FileText,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Trash2,
  Share2,
  Pencil,
} from 'lucide-react';
import { CountUp } from '../../../shared/components/CountUp';
import { AnimatedTabs, TabItem } from '../../../shared/components/AnimatedTabs';
import { triggerConfetti } from '../../../shared/utils/confetti';

interface InvoiceListProps {
  userId: string;
  customers: CustomerEntity[];
  merchant: UserAccount;
  language: AppLanguage;
}

export const InvoiceList: React.FC<InvoiceListProps> = ({
  userId,
  customers,
  merchant,
  language,
}) => {
  const toast = useToast();
  const {
    invoices,
    metrics,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    addInvoice,
    updateInvoice,
    settleInvoice,
    deleteInvoice,
  } = useInvoices(userId);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<InvoiceEntity | null>(null);
  const [selectedInvoiceForView, setSelectedInvoiceForView] = useState<InvoiceEntity | null>(null);

  // Settlement dialog state
  const [settlingInvoice, setSettlingInvoice] = useState<InvoiceEntity | null>(null);
  const [settleUtr, setSettleUtr] = useState('');
  const [settleAmount, setSettleAmount] = useState<number>(0);

  const handleOpenSettle = (inv: InvoiceEntity) => {
    setSettlingInvoice(inv);
    setSettleAmount(inv.balanceDue);
    setSettleUtr(`UPI${Math.floor(100000000000 + Math.random() * 900000000000)}`);
  };

  const handleConfirmSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingInvoice || settleAmount <= 0) return;

    settleInvoice(settlingInvoice.id, settleUtr, settleAmount);
    triggerConfetti();
    toast.success(
      loc(
        language,
        `ઇન્વૉઇસ #${settlingInvoice.invoiceNumber} માં ₹${settleAmount} જમા થયા!`,
        `इनवॉइस #${settlingInvoice.invoiceNumber} में ₹${settleAmount} जमा हुए!`,
        `Recorded payment of ₹${settleAmount} on Invoice #${settlingInvoice.invoiceNumber}`
      )
    );
    setSettlingInvoice(null);
  };

  const handleDelete = (id: string, num: string) => {
    deleteInvoice(id);
    toast.info(
      loc(
        language,
        `ઇન્વૉઇસ #${num} ડિલીટ કર્યું`,
        `इनवॉइस #${num} हटाया गया`,
        `Invoice #${num} deleted`
      )
    );
  };

  const shareViaWhatsApp = (inv: InvoiceEntity) => {
    const displayName = formatPartyName(inv.partyName, language);
    const text =
      `*🧾 ${merchant.businessName}*\n` +
      `*ઇન્વૉઇસ:* #${inv.invoiceNumber}\n` +
      `*તારીખ:* ${inv.invoiceDate}\n` +
      `*ગ્રાહક:* ${displayName}\n` +
      `*કુલ રકમ:* ₹${inv.totalAmount.toLocaleString('en-IN')}\n` +
      `*બાકી રકમ:* ₹${inv.balanceDue.toLocaleString('en-IN')}\n` +
      `*UPI ID:* ${merchant.upiId}\n\n` +
      `કૃપા કરીને સમયસર ચુકવણી કરશો. આભાર!`;
    const url = `https://wa.me/91${inv.partyPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const getStatusText = (status: InvoiceEntity['status']) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D]">
            <CheckCircle2 size={12} />
            <span>{loc(language, 'ચુકતે', 'पूर्ण', 'Paid')}</span>
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
            <Clock size={12} />
            <span>{loc(language, 'અંશતઃ', 'आंशिक', 'Partial')}</span>
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D92D20]">
            <AlertTriangle size={12} />
            <span>{loc(language, 'મુદત વીતી', 'अतिदेय', 'Overdue')}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1155CC]">
            <Clock size={12} />
            <span>{loc(language, 'બાકી', 'बकाया', 'Unpaid')}</span>
          </span>
        );
    }
  };

  const filterTabs: TabItem<any>[] = [
    { id: 'ALL', label: loc(language, 'બધા', 'सभी', 'All') },
    { id: 'UNPAID', label: loc(language, 'બાકી', 'बकाया', 'Unpaid') },
    { id: 'OVERDUE', label: loc(language, 'મુદત બહાર', 'अतिदेय', 'Overdue'), badge: metrics.overdueInvoicesCount },
    { id: 'PAID', label: loc(language, 'ચુકવાયેલ', 'पूर्ण', 'Paid') },
    { id: 'SALE', label: loc(language, 'વેચાણ', 'बिक्री', 'Sales') },
    { id: 'PURCHASE', label: loc(language, 'ખરીદી', 'खरीद', 'Purchases') },
  ];

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Top 4 Financial Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {loc(language, 'કુલ વેચાણ', 'कुल बिक्री', 'Total Sales')}
          </p>
          <div className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            <CountUp value={metrics.totalSales} prefix="₹" />
          </div>
          <p className="text-[11px] text-[#15803D] font-semibold mt-0.5 truncate">
            {loc(language, 'વેચાણ બિલ', 'बिक्री राजस्व', 'Sales Billing')}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {loc(language, 'લેવાના બાકી', 'कुल लेना है', 'Receivables')}
          </p>
          <div className="text-lg sm:text-2xl font-extrabold text-[#1155CC] mt-1 tabular-nums">
            <CountUp value={metrics.totalReceivables} prefix="₹" />
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {metrics.pendingInvoicesCount} {loc(language, 'બાકી બિલ', 'लंबित बिल', 'pending')}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {loc(language, 'મુદત વીતેલ', 'अतिदेय राशि', 'Overdue')}
          </p>
          <div className="text-lg sm:text-2xl font-extrabold text-[#D92D20] mt-1 tabular-nums">
            <CountUp value={metrics.overdueReceivables} prefix="₹" />
          </div>
          <p className="text-[11px] text-[#D92D20] font-semibold mt-0.5 tabular-nums">
            {metrics.overdueInvoicesCount} {loc(language, 'મુદત બહાર', 'अतिदेय बिल', 'overdue bills')}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">
            {loc(language, 'કુલ ખરીદી', 'कुल खरीद', 'Purchases')}
          </p>
          <div className="text-lg sm:text-2xl font-extrabold text-slate-800 mt-1 tabular-nums">
            <CountUp value={metrics.totalPurchases} prefix="₹" />
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums truncate">
            {loc(language, 'બાકી:', 'देय:', 'Payables:')} ₹{metrics.totalPayables.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Action Header & Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-3.5 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#1155CC] shrink-0" />
              <span className="truncate">
                {loc(language, 'ઇન્વૉઇસ અને જીએસટી બિલિંગ', 'इनवॉइस एवं जीएसटी बिलिंग', 'Invoices & GST Billing')}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'વેચાણ, ખરીદી અને GST બિલ ઓટોમેટિક ખાતાવહી સાથે જોડાયેલ',
                'बिक्री, खरीद और GST बिल सीधे खाताबुक से जुड़े',
                'GST billing & receipts synced directly with your Khata ledger'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs sm:text-sm font-bold shadow-xs whitespace-nowrap transition-colors shrink-0"
          >
            <Plus size={16} />
            <span>{loc(language, 'નવું ઇન્વૉઇસ બનાવો', 'नया इनवॉइस बनाएं', 'New Invoice')}</span>
          </button>
        </div>

        {/* Search & Filter Tabs */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={loc(
                language,
                'ઇન્વૉઇસ #, વેપારીનું નામ અથવા ફોન શોધો...',
                'इनवॉइस #, पार्टी का नाम या फोन खोजें...',
                'Search by Invoice #, Party Name or Phone...'
              )}
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 rounded-md border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
            />
          </div>

          <div className="overflow-x-auto scrollbar-none">
            <AnimatedTabs
              tabs={filterTabs}
              activeTab={filter}
              onChange={newTab => setFilter(newTab as any)}
            />
          </div>
        </div>
      </div>

      {/* Invoice Ledger List */}
      {invoices.length === 0 ? (
        <div className="bg-white rounded-lg p-10 text-center border border-slate-200 shadow-2xs">
          <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
          <h3 className="text-sm font-bold text-slate-800">
            {loc(language, 'કોઈ ઇન્વૉઇસ મળ્યું નથી', 'कोई इनवॉइस नहीं मिला', 'No Invoices Found')}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {loc(
              language,
              'નવું GST ઇન્વૉઇસ અથવા બિલ બનાવવા માટે "નવું ઇન્વૉઇસ બનાવો" બટન દબાવો.',
              'नया GST इनवॉइस या बिल बनाने के लिए "नया इनवॉइस बनाएं" बटन पर क्लिक करें।',
              'Create your first GST invoice and automatically sync it with your party Khata.'
            )}
          </p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="mt-4 min-h-[42px] px-4 bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold rounded-md shadow-xs transition-colors"
          >
            + {loc(language, 'પ્રથમ ઇન્વૉઇસ બનાવો', 'पहला इनवॉइस बनाएं', 'Create First Invoice')}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-2xs">
          {invoices.map(inv => {
            const isSale = inv.type === 'SALE';
            const partyDisplayName = formatPartyName(inv.partyName, language);
            return (
              <div
                key={inv.id}
                className="p-3.5 sm:p-4 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                {/* Left: Invoice Info */}
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center font-bold shrink-0 border ${
                      isSale
                        ? 'bg-emerald-50 border-emerald-200 text-[#15803D]'
                        : 'bg-blue-50 border-blue-200 text-[#1155CC]'
                    }`}
                  >
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs text-slate-900">
                        #{inv.invoiceNumber}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        · {isSale ? loc(language, 'વેચાણ', 'बिक्री', 'SALE') : loc(language, 'ખરીદી', 'खरीद', 'PURCHASE')}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      {getStatusText(inv.status)}
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm mt-0.5 truncate">{partyDisplayName}</h4>
                    <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5 tabular-nums">
                      <span>{inv.invoiceDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{loc(language, 'મુદત:', 'अंतिम तिथि:', 'Due:')} {inv.dueDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inv.lineItems.length} {loc(language, 'આઇટમ્સ', 'आइटम', 'items')}</span>
                    </p>
                  </div>
                </div>

                {/* Right: Amounts & Actions */}
                <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5 sm:gap-3 border-t border-slate-100 md:border-t-0 pt-2.5 md:pt-0">
                  <div className="text-left md:text-right shrink-0">
                    <div className="text-base font-extrabold text-slate-900 tabular-nums">
                      <CountUp value={inv.totalAmount} prefix="₹" />
                    </div>
                    {inv.balanceDue > 0 && (
                      <div className="text-[11px] font-bold text-[#D92D20] tabular-nums">
                        {loc(language, 'બાકી:', 'बकाया:', 'Due:')} ₹{inv.balanceDue.toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 shrink-0 ml-auto md:ml-0">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoiceForView(inv)}
                      title={loc(language, 'બિલ જુઓ', 'बिल देखें', 'View / Print')}
                      className="w-9 h-9 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                    >
                      <Eye size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingInvoice(inv)}
                      title={loc(language, 'ઇન્વૉઇસ સુધારો', 'इनवॉइस संपादित करें', 'Edit Invoice')}
                      className="w-9 h-9 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => shareViaWhatsApp(inv)}
                      title={loc(language, 'WhatsApp પર શેર કરો', 'WhatsApp पर साझा करें', 'Share via WhatsApp')}
                      className="w-9 h-9 rounded-md bg-emerald-50 hover:bg-emerald-100 text-[#15803D] flex items-center justify-center transition-colors"
                    >
                      <Share2 size={15} />
                    </button>

                    {inv.balanceDue > 0 && (
                      <button
                        type="button"
                        onClick={() => handleOpenSettle(inv)}
                        className="min-h-[36px] px-2.5 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1155CC] text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        {loc(language, 'જમા', 'जमा', 'Pay')}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(inv.id, inv.invoiceNumber)}
                      title={loc(language, 'ડિલીટ', 'हटाएं', 'Delete')}
                      className="w-9 h-9 rounded-md hover:bg-rose-50 text-slate-400 hover:text-[#D92D20] flex items-center justify-center transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Invoice Modal */}
      {isCreateOpen && (
        <CreateInvoiceModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={inv => {
            addInvoice(inv);
            setIsCreateOpen(false);
          }}
          parties={customers}
          userId={userId}
          language={language}
        />
      )}

      {/* Edit Invoice Modal */}
      {editingInvoice && (
        <CreateInvoiceModal
          isOpen={Boolean(editingInvoice)}
          onClose={() => setEditingInvoice(null)}
          initialInvoice={editingInvoice}
          onSubmit={(invData, invId) => {
            if (invId) {
              updateInvoice({
                ...invData,
                id: invId,
                createdAt: editingInvoice.createdAt,
              });
            }
            setEditingInvoice(null);
          }}
          parties={customers}
          userId={userId}
          language={language}
        />
      )}

      {/* Invoice View / Print Modal */}
      {selectedInvoiceForView && (
        <InvoiceViewModal
          isOpen={Boolean(selectedInvoiceForView)}
          onClose={() => setSelectedInvoiceForView(null)}
          invoice={selectedInvoiceForView}
          merchant={merchant}
          language={language}
          onSettle={(id: string, utr: string) => {
            settleInvoice(id, utr);
            triggerConfetti();
            setSelectedInvoiceForView(null);
          }}
        />
      )}

      {/* Settle Invoice Quick Dialog */}
      {settlingInvoice && (typeof document !== 'undefined' ? createPortal(
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setSettlingInvoice(null);
          }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-[2px] animate-fadeIn"
        >
          <div className="bg-white rounded-t-lg sm:rounded-lg p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] w-full max-w-md shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-base mb-1">
              {loc(language, 'ચુકવણી જમા કરો', 'भुगतान दर्ज करें', 'Record Payment')}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {loc(language, 'ઇન્વૉઇસ', 'इनवॉइस', 'Invoice')} #{settlingInvoice.invoiceNumber} · {formatPartyName(settlingInvoice.partyName, language)}
            </p>

            <form onSubmit={handleConfirmSettle} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {loc(language, 'જમા કરવાની રકમ (₹) *', 'जमा राशि (₹) *', 'Amount to Settle (₹) *')}
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={settlingInvoice.balanceDue}
                  value={settleAmount}
                  onChange={e => setSettleAmount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm font-extrabold tabular-nums text-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
                <span className="text-[11px] text-slate-500 tabular-nums mt-1 block">
                  {loc(language, 'કુલ બાકી:', 'कुल बकाया:', 'Total Balance Due:')} ₹{settlingInvoice.balanceDue.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  UPI / Bank Reference UTR *
                </label>
                <input
                  type="text"
                  required
                  value={settleUtr}
                  onChange={e => setSettleUtr(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettlingInvoice(null)}
                  className="min-h-[42px] rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors"
                >
                  {loc(language, 'ચુકવણી કન્ફર્મ કરો', 'भुगतान पुष्ट करें', 'Confirm Payment')}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      ) : null)}
    </div>
  );
};
