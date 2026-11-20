import React, { useState } from 'react';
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
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Trash2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Building2,
  Share2,
  Pencil,
} from 'lucide-react';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { CountUp } from '../../../shared/components/CountUp';
import { MagneticButton } from '../../../shared/components/MagneticButton';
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
      `*🧾 શ્રી ${merchant.businessName}*\n` +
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

  const getStatusBadge = (status: InvoiceEntity['status']) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={12} />
            <span>{loc(language, 'ચુકવાઈ ગયું (Paid)', 'पूर्ण (Paid)', 'Paid')}</span>
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} />
            <span>{loc(language, 'અંશતઃ (Partial)', 'आंशिक (Partial)', 'Partial')}</span>
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
            <AlertTriangle size={12} />
            <span>{loc(language, 'મુદત વીતી ગઈ (Overdue)', 'अतिदेय (Overdue)', 'Overdue')}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock size={12} />
            <span>{loc(language, 'બાકી (Unpaid)', 'बकाया (Unpaid)', 'Unpaid')}</span>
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
    <div className="space-y-5 animate-fadeIn">
      {/* Top ERP Financial Metric Cards with Spotlight & CountUp */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SpotlightCard variant="emerald" className="p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ વેચાણ (Sales)', 'कुल बिक्री (Sales)', 'Total Sales')}
            </p>
            <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              <CountUp value={metrics.totalSales} prefix="₹" />
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-0.5">
              <TrendingUp size={12} />
              <span>{loc(language, 'વેચાણ બિલ', 'बिक्री राजस्व', 'Sales Revenue')}</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <TrendingUp size={22} />
          </div>
        </SpotlightCard>

        <SpotlightCard variant="blue" className="p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'લેવાની બાકી રકમ', 'कुल लेना है (Receivables)', 'Receivables')}
            </p>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">
              <CountUp value={metrics.totalReceivables} prefix="₹" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {metrics.pendingInvoicesCount} {loc(language, 'બાકી બિલો', 'लंबित बिल', 'Pending')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <DollarSign size={22} />
          </div>
        </SpotlightCard>

        <SpotlightCard variant="rose" className="p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'મુદત વીતેલી રકમ', 'अतिदेय राशि', 'Overdue Amount')}
            </p>
            <div className="text-xl sm:text-2xl font-black text-rose-600 mt-1">
              <CountUp value={metrics.overdueReceivables} prefix="₹" />
            </div>
            <p className="text-[11px] text-rose-500 font-semibold mt-0.5 flex items-center gap-0.5">
              <AlertTriangle size={12} />
              <span>{metrics.overdueInvoicesCount} {loc(language, 'બિલ મુદત બહાર', 'बिल अतिदेय', 'Overdue bills')}</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <Clock size={22} />
          </div>
        </SpotlightCard>

        <SpotlightCard variant="default" className="p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ ખરીદી (Purchases)', 'कुल खरीद (Purchases)', 'Total Purchases')}
            </p>
            <div className="text-xl sm:text-2xl font-black text-slate-800 mt-1">
              <CountUp value={metrics.totalPurchases} prefix="₹" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {loc(language, 'ચૂકવવાની રકમ:', 'देय राशि:', 'Payables:')} ₹{metrics.totalPayables.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <TrendingDown size={22} />
          </div>
        </SpotlightCard>
      </div>

      {/* Action Header & Filters */}
      <SpotlightCard variant="default" className="p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>{loc(language, 'ઇન્વૉઇસ અને જીએસટી બિલિંગ રજિસ્ટર', 'इनवॉइस एवं जीएसटी बिलिंग रजिस्टर', 'Invoices & GST Billing Ledger')}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'વેચાણ, ખરીદી, GST ટેક્સ અને લાઇન-આઇટમ હિસાબનું સંપૂર્ણ ERP મેનેજમેન્ટ',
                'बिक्री, खरीद, GST टैक्स एवं लाइन-आइटम हिसाब का संपूर्ण ERP प्रबंधन',
                'Enterprise structured billing with GST line items & auto-sync to Khata'
              )}
            </p>
          </div>

          <MagneticButton
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={17} />
            <span>{loc(language, 'નવું ઇન્વૉઇસ બનાવો', 'नया इनवॉइस बनाएं', 'New Invoice')}</span>
          </MagneticButton>
        </div>

        {/* Filter Chips & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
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
              className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
            />
          </div>

          <AnimatedTabs
            tabs={filterTabs}
            activeTab={filter}
            onChange={newTab => setFilter(newTab as any)}
          />
        </div>
      </SpotlightCard>

      {/* Invoice Data Table / Card Grid */}
      {invoices.length === 0 ? (
        <div className="bg-white/85 backdrop-blur-md rounded-3xl p-12 text-center border border-slate-200 shadow-xs">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">
            {loc(language, 'કોઈ ઇન્વૉઇસ મળ્યું નથી', 'कोई इनवॉइस नहीं मिला', 'No Invoices Found')}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {loc(
              language,
              'નવું GST ઇન્વૉઇસ અથવા બિલ બનાવવા માટે ઉપર આપેલ "નવું ઇન્વૉઇસ બનાવો" બટન દબાવો.',
              'नया GST इनवॉइस या बिल बनाने के लिए ऊपर दिए गए "नया इनवॉइस बनाएं" बटन पर क्लिक करें।',
              'Create your first invoice with GST calculations and auto-sync with customer Khata.'
            )}
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
          >
            + {loc(language, 'પ્રથમ ઇન્વૉઇસ બનાવો', 'पहला इनवॉइस बनाएं', 'Create First Invoice')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map(inv => {
            const isSale = inv.type === 'SALE';
            const partyDisplayName = formatPartyName(inv.partyName, language);
            return (
              <SpotlightCard
                key={inv.id}
                variant={inv.status === 'PAID' ? 'emerald' : inv.status === 'OVERDUE' ? 'rose' : 'blue'}
                className="p-4 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left: Invoice info & Party */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold shrink-0 ${
                      isSale ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'
                    }`}
                  >
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm text-slate-900">
                        #{inv.invoiceNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isSale ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {isSale ? loc(language, 'વેચાણ', 'बिक्री', 'SALE') : loc(language, 'ખરીદી', 'खरीद', 'PURCHASE')}
                      </span>
                      {getStatusBadge(inv.status)}
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm mt-1">{partyDisplayName}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{loc(language, 'તારીખ:', 'तारीख:', 'Date:')} {inv.invoiceDate}</span>
                      <span>•</span>
                      <span>{loc(language, 'મુદત:', 'अंतिम तिथि:', 'Due:')} {inv.dueDate}</span>
                      <span>•</span>
                      <span>{inv.lineItems.length} {loc(language, 'આઇટમ્સ', 'आइटम', 'items')}</span>
                    </p>
                  </div>
                </div>

                {/* Right: Amounts & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-slate-400 font-medium">{loc(language, 'કુલ રકમ', 'कुल राशि', 'Total')}</p>
                    <div className="text-base font-black text-slate-900">
                      <CountUp value={inv.totalAmount} prefix="₹" />
                    </div>
                    <div className="text-[11px] font-semibold text-rose-600">
                      {loc(language, 'બાકી:', 'बकाया:', 'Due:')} <CountUp value={inv.balanceDue} prefix="₹" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* View Button */}
                    <button
                      onClick={() => setSelectedInvoiceForView(inv)}
                      title={loc(language, 'બિલ જુઓ', 'बिल देखें', 'View / Print')}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95 transition-all"
                    >
                      <Eye size={16} />
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => setEditingInvoice(inv)}
                      title={loc(language, 'ઇન્વૉઇસ સુધારો', 'इनवॉइस संपादित करें', 'Edit Invoice')}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95 transition-all"
                    >
                      <Pencil size={15} />
                    </button>

                    {/* WhatsApp Button */}
                    <button
                      onClick={() => shareViaWhatsApp(inv)}
                      title={loc(language, 'WhatsApp પર શેર કરો', 'WhatsApp पर साझा करें', 'Share via WhatsApp')}
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 active:scale-95 transition-all"
                    >
                      <Share2 size={16} />
                    </button>

                    {/* Settle / Pay Button */}
                    {inv.balanceDue > 0 && (
                      <button
                        onClick={() => handleOpenSettle(inv)}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold active:scale-95 transition-all"
                      >
                        {loc(language, 'ચુકવણી જમા', 'भुगतान जमा', 'Record Payment')}
                      </button>
                    )}

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(inv.id, inv.invoiceNumber)}
                      title={loc(language, 'ડિલીટ', 'हटाएं', 'Delete')}
                      className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 active:scale-95 transition-all"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </SpotlightCard>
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
      {settlingInvoice && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setSettlingInvoice(null);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
        >
          <div className="bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base mb-1">
              {loc(language, 'ચુકવણી જમા કરો (Record Payment)', 'भुगतान दर्ज करें (Record Payment)', 'Record Payment')}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {loc(language, 'ઇન્વૉઇસ', 'इनवॉइस', 'Invoice')} #{settlingInvoice.invoiceNumber} • {formatPartyName(settlingInvoice.partyName, language)}
            </p>

            <form onSubmit={handleConfirmSettle} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {loc(language, 'જમા કરવાની રકમ (Amount in ₹) *', 'जमा राशि (Amount in ₹) *', 'Amount to Settle (₹) *')}
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={settlingInvoice.balanceDue}
                  value={settleAmount}
                  onChange={e => setSettleAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emerald-700"
                />
                <span className="text-[11px] text-slate-400">
                  {loc(language, 'કુલ બાકી:', 'कुल बकाया:', 'Total Balance Due:')} ₹{settlingInvoice.balanceDue.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  UPI / Bank Reference UTR *
                </label>
                <input
                  type="text"
                  required
                  value={settleUtr}
                  onChange={e => setSettleUtr(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSettlingInvoice(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
                >
                  {loc(language, 'ચુકવણી કન્ફર્મ કરો', 'भुगतान पुष्ट करें', 'Confirm Payment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
