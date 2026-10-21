import React, { useState } from 'react';
import { CustomerEntity, InvoiceEntity, UserAccount } from '../../../shared/types';
import { useInvoices } from '../hooks/useInvoices';
import { CreateInvoiceModal } from './CreateInvoiceModal';
import { InvoiceViewModal } from './InvoiceViewModal';
import { AppLanguage } from '../../../shared/utils/localeStrings';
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
    toast.success(
      language === 'gu'
        ? `ઇન્વૉઇસ #${settlingInvoice.invoiceNumber} માં ₹${settleAmount} જમા થયા!`
        : `Recorded payment of ₹${settleAmount} on Invoice #${settlingInvoice.invoiceNumber}`
    );
    setSettlingInvoice(null);
  };

  const handleDelete = (id: string, num: string) => {
    if (window.confirm(language === 'gu' ? `શું તમે ખરેખર ઇન્વૉઇસ #${num} ડિલીટ કરવા માંગો છો?` : `Are you sure you want to delete Invoice #${num}?`)) {
      deleteInvoice(id);
      toast.info(language === 'gu' ? `ઇન્વૉઇસ #${num} ડિલીટ કર્યું` : `Invoice #${num} deleted`);
    }
  };

  const shareViaWhatsApp = (inv: InvoiceEntity) => {
    const text =
      `*🧾 શ્રી ${merchant.businessName}*\n` +
      `*ઇન્વૉઇસ:* #${inv.invoiceNumber}\n` +
      `*તારીખ:* ${inv.invoiceDate}\n` +
      `*ગ્રાહક:* ${inv.partyName}\n` +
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
            <span>ચુકવાઈ ગયું (Paid)</span>
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock size={12} />
            <span>અંશતઃ (Partial)</span>
          </span>
        );
      case 'OVERDUE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle size={12} />
            <span>મુદત વીતી ગઈ (Overdue)</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock size={12} />
            <span>બાકી (Unpaid)</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top ERP Financial Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {language === 'gu' ? 'કુલ વેચાણ (Sales)' : 'Total Sales'}
            </p>
            <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              ₹{metrics.totalSales.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-0.5">
              <TrendingUp size={12} />
              <span>{language === 'gu' ? 'વેચાણ બિલ' : 'Sales Revenue'}</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {language === 'gu' ? 'લેવાની બાકી રકમ' : 'Receivables'}
            </p>
            <p className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">
              ₹{metrics.totalReceivables.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {metrics.pendingInvoicesCount} {language === 'gu' ? 'બાકી બિલો' : 'Pending'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <DollarSign size={22} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {language === 'gu' ? 'મુદત વીતેલી રકમ' : 'Overdue Amount'}
            </p>
            <p className="text-xl sm:text-2xl font-black text-rose-600 mt-1">
              ₹{metrics.overdueReceivables.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-rose-500 font-semibold mt-0.5 flex items-center gap-0.5">
              <AlertTriangle size={12} />
              <span>{metrics.overdueInvoicesCount} {language === 'gu' ? 'બિલ મુદત બહાર' : 'Overdue bills'}</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <Clock size={22} />
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {language === 'gu' ? 'કુલ ખરીદી (Purchases)' : 'Total Purchases'}
            </p>
            <p className="text-xl sm:text-2xl font-black text-slate-800 mt-1">
              ₹{metrics.totalPurchases.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {language === 'gu' ? 'ચૂકવવાની રકમ:' : 'Payables:'} ₹{metrics.totalPayables.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <TrendingDown size={22} />
          </div>
        </div>
      </div>

      {/* Action Header & Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>{language === 'gu' ? 'ઇન્વૉઇસ અને જીએસટી બિલિંગ રજિસ્ટર' : 'Invoices & GST Billing Ledger'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'gu'
                ? 'વેચાણ, ખરીદી, GST ટેક્સ અને લાઇન-આઇટમ હિસાબનું સંપૂર્ણ ERP મેનેજમેન્ટ'
                : 'Enterprise structured billing with GST line items & auto-sync to Khata'}
            </p>
          </div>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={17} />
            <span>{language === 'gu' ? 'નવું ઇન્વૉઇસ બનાવો' : 'New Invoice'}</span>
          </button>
        </div>

        {/* Filter Chips & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={
                language === 'gu'
                  ? 'ઇન્વૉઇસ #, વેપારીનું નામ અથવા ફોન શોધો...'
                  : 'Search by Invoice #, Party Name or Phone...'
              }
              className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'ALL', label: language === 'gu' ? 'બધા' : 'All' },
                { id: 'UNPAID', label: language === 'gu' ? 'બાકી' : 'Unpaid' },
                { id: 'OVERDUE', label: language === 'gu' ? 'મુદત બહાર' : 'Overdue' },
                { id: 'PAID', label: language === 'gu' ? 'ચુકવાયેલ' : 'Paid' },
                { id: 'SALE', label: language === 'gu' ? 'વેચાણ (Sales)' : 'Sales' },
                { id: 'PURCHASE', label: language === 'gu' ? 'ખરીદી (Purchases)' : 'Purchases' },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  filter === tab.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice Data Table / Card Grid */}
      {invoices.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">
            {language === 'gu' ? 'કોઈ ઇન્વૉઇસ મળ્યું નથી' : 'No Invoices Found'}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {language === 'gu'
              ? 'નવું GST ઇન્વૉઇસ અથવા બિલ બનાવવા માટે ઉપર આપેલ "નવું ઇન્વૉઇસ બનાવો" બટન દબાવો.'
              : 'Create your first invoice with GST calculations and auto-sync with customer Khata.'}
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
          >
            + {language === 'gu' ? 'પ્રથમ ઇન્વૉઇસ બનાવો' : 'Create First Invoice'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map(inv => {
            const isSale = inv.type === 'SALE';
            return (
              <div
                key={inv.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:border-blue-400 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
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
                        {isSale ? 'વેચાણ' : 'ખરીદી'}
                      </span>
                      {getStatusBadge(inv.status)}
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm mt-1">{inv.partyName}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>તારીખ: {inv.invoiceDate}</span>
                      <span>•</span>
                      <span>મુદત: {inv.dueDate}</span>
                      <span>•</span>
                      <span>{inv.lineItems.length} આઇટમ્સ</span>
                    </p>
                  </div>
                </div>

                {/* Right: Amounts & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-slate-400 font-medium">કુલ રકમ</p>
                    <p className="text-base font-black text-slate-900">
                      ₹{inv.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] font-semibold text-rose-600">
                      બાકી: ₹{inv.balanceDue.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* View Button */}
                    <button
                      onClick={() => setSelectedInvoiceForView(inv)}
                      title="બિલ જુઓ (View / Print)"
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                      <Eye size={16} />
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => setEditingInvoice(inv)}
                      title="ઇન્વૉઇસ સુધારો (Edit)"
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                      <Pencil size={15} />
                    </button>

                    {/* WhatsApp Button */}
                    <button
                      onClick={() => shareViaWhatsApp(inv)}
                      title="WhatsApp પર શેર કરો"
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                    >
                      <Share2 size={16} />
                    </button>

                    {/* Settle / Pay Button */}
                    {inv.balanceDue > 0 && (
                      <button
                        onClick={() => handleOpenSettle(inv)}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                      >
                        ચુકવણી જમા
                      </button>
                    )}

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(inv.id, inv.invoiceNumber)}
                      title="ડિલીટ"
                      className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
        >
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base mb-1">
              ચુકવણી જમા કરો (Record Payment)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              ઇન્વૉઇસ #{settlingInvoice.invoiceNumber} • {settlingInvoice.partyName}
            </p>

            <form onSubmit={handleConfirmSettle} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  જમા કરવાની રકમ (Amount in ₹) *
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
                  કુલ બાકી: ₹{settlingInvoice.balanceDue.toLocaleString('en-IN')}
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
                  રદ કરો
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                >
                  ચુકવણી કન્ફર્મ કરો
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
