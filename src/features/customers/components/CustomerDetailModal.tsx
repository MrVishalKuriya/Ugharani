import React, { useState, useMemo } from 'react';
import { CustomerEntity, DueEntity, UserAccount } from '../../../shared/types';
import { DueFormData } from '../../dues/types';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';
import { 
  X, 
  Phone, 
  MessageCircle, 
  Plus, 
  Calendar, 
  ArrowDownRight, 
  ArrowUpRight, 
  Send, 
  Copy, 
  Check, 
  QrCode, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  Search,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { EditCustomerDialog } from './EditCustomerDialog';
import { KhatabookEntryModal } from './KhatabookEntryModal';
import { KhatabookStatementModal } from './KhatabookStatementModal';
import { EditDueModal } from '../../dues/components/EditDueModal';
import { formatPartyName, formatNotes } from '../../../shared/utils/localeStrings';

interface CustomerDetailModalProps {
  customer: CustomerEntity;
  dues: DueEntity[];
  balance: number;
  merchant?: UserAccount;
  language?: 'gu' | 'hi' | 'en';
  onClose: () => void;
  onAddDue: (formData: DueFormData) => void;
  onUpdateDue?: (updated: DueEntity) => void;
  onDeleteDue?: (dueId: string) => void;
  onMarkPaid?: (dueId: string) => void;
  onOpenQr: (due: DueEntity) => void;
  onUpdateCustomer?: (updated: CustomerEntity) => void;
  onDeleteCustomer?: (id: string) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  dues,
  balance,
  merchant,
  language = 'gu',
  onClose,
  onAddDue,
  onUpdateDue,
  onDeleteDue,
  onMarkPaid,
  onOpenQr,
  onUpdateCustomer,
  onDeleteCustomer,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'GIVE' | 'GET' | 'PENDING' | 'PAID'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sub-modal states
  const [isEditCustomerOpen, setIsEditCustomerOpen] = useState(false);
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [entryModalType, setEntryModalType] = useState<'GIVE' | 'GET'>('GIVE');
  const [isStatementOpen, setIsStatementOpen] = useState(false);
  const [editingDue, setEditingDue] = useState<DueEntity | null>(null);

  const cleanPhone = customer.whatsappNumber.replace(/[^0-9]/g, '');
  const merchantName = merchant?.businessName || merchant?.displayName || 'વેપારી ખાતાવહી';
  const merchantVpa = merchant?.upiVpa || merchant?.upiId || 'merchant@okaxis';

  // Compute stats: total gave, total got
  const { totalGave, totalGot } = useMemo(() => {
    let gave = 0;
    let got = 0;
    dues.forEach(d => {
      if (d.transactionType === 'GIVE') gave += d.amountInRupees;
      else got += d.amountInRupees;
    });
    return { totalGave: gave, totalGot: got };
  }, [dues]);

  // Compute chronological running balance for each due entry (Khatabook passbook style)
  const duesWithRunningBalance = useMemo(() => {
    // Sort oldest to newest to compute running balance correctly
    const sorted = [...dues].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    let currentBalance = 0;
    const withBal = sorted.map(d => {
      if (d.transactionType === 'GIVE') {
        currentBalance += d.amountInRupees;
      } else {
        currentBalance -= d.amountInRupees;
      }
      return {
        ...d,
        runningBalance: currentBalance,
      };
    });

    // Return reversed so newest appears on top for display
    return withBal.reverse();
  }, [dues]);

  // Filter and search
  const filteredDues = useMemo(() => {
    return duesWithRunningBalance.filter(d => {
      // Type / Status filter
      if (filter === 'GIVE' && d.transactionType !== 'GIVE') return false;
      if (filter === 'GET' && d.transactionType !== 'GET') return false;
      if (filter === 'PENDING' && d.status === 'paid') return false;
      if (filter === 'PAID' && d.status !== 'paid') return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const descMatch = (d.description || '').toLowerCase().includes(q);
        const refMatch = (d.transactionRef || '').toLowerCase().includes(q);
        const amountMatch = d.amountInRupees.toString().includes(q);
        return descMatch || refMatch || amountMatch;
      }

      return true;
    });
  }, [duesWithRunningBalance, filter, searchQuery]);

  const constructWhatsAppMessage = (amount: number, dueRef?: string, dueDesc?: string) => {
    const amountStr = `₹${amount.toLocaleString('en-IN')}`;
    const upiLink = buildUpiUri({
      payeeVpa: merchantVpa,
      payeeName: merchantName,
      amount: amount > 0 ? amount : undefined,
      transactionNote: dueDesc || `Due Payment for ${customer.name}`,
      transactionRef: dueRef || `REM${Date.now().toString().slice(-6)}`,
    });

    if (language === 'hi') {
      return (
        `नमस्ते *${customer.name}* जी 🙏,\n\n` +
        `*उगाही (Ugharani) बहीखाता भुगतान स्मरण:*\n` +
        `*${merchantName}* के यहाँ आपका बकाया हिसाब:\n` +
        `💰 *कुल बकाया राशि: ${amountStr}*\n` +
        (dueDesc ? `📝 *विवरण:* ${dueDesc}\n` : '') +
        `\n📲 *UPI द्वारा तुरंत भुगतान करने के लिए यहाँ क्लिक करें:*\n${upiLink}\n\n` +
        `📌 *व्यापारी UPI ID:* \`${merchantVpa}\`\n` +
        `(Google Pay, PhonePe, Paytm, BHIM द्वारा मान्य)\n\n` +
        `भुगतान पूरा करने के बाद कृपया स्क्रीनशॉट साझा करें। धन्यवाद! 💐`
      );
    }

    if (language === 'en') {
      return (
        `Hello *${customer.name}*,\n\n` +
        `*Payment Reminder from Ugharani Digital Ledger:*\n` +
        `Your outstanding balance with *${merchantName}* is:\n` +
        `💰 *Total Amount Due: ${amountStr}*\n` +
        (dueDesc ? `📝 *Note:* ${dueDesc}\n` : '') +
        `\n📲 *Click to pay directly via UPI:*\n${upiLink}\n\n` +
        `📌 *Merchant UPI ID:* \`${merchantVpa}\`\n` +
        `(Google Pay, PhonePe, Paytm, BHIM UPI)\n\n` +
        `Please share the payment reference or screenshot once completed. Thank you!`
      );
    }

    // Default Gujarati
    return (
      `નમસ્તે *${customer.name}* જી 🙏,\n\n` +
      `*ઉઘરાણી (Ugharani) ડિજિટલ ખાતાવહી પેમેન્ટ રીમાઇન્ડર:*\n` +
      `*${merchantName}* ખાતે આપનો બાકી વ્યવહાર હિસાબ:\n` +
      `💰 *કુલ બાકી રકમ: ${amountStr}*\n` +
      (dueDesc ? `📝 *વિગત:* ${dueDesc}\n` : '') +
      `\n📲 *UPI દ્વારા તુરંત ચુકવણી કરવા માટે નીચેની લિંક પર ક્લિક કરો:*\n${upiLink}\n\n` +
      `📌 *વેપારી UPI ID:* \`${merchantVpa}\`\n` +
      `(Google Pay, PhonePe, Paytm, BHIM વડે માન્ય)\n\n` +
      `ચુકવણી પૂર્ણ થયા પછી સ્ક્રીનશોટ અથવા UTR નંબર મોકલી આપવા વિનંતી. આભાર! 💐`
    );
  };

  const handleSendWhatsAppReminder = (amount: number, dueRef?: string, dueDesc?: string) => {
    const message = constructWhatsAppMessage(amount, dueRef, dueDesc);
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleCopyMessage = (amount: number) => {
    const message = constructWhatsAppMessage(amount);
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenAddEntry = (type: 'GIVE' | 'GET') => {
    setEntryModalType(type);
    setIsEntryModalOpen(true);
  };

  const previewMessage = constructWhatsAppMessage(balance > 0 ? balance : 0);

  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Top Header with Khatabook Action Controls */}
        <div className="p-3.5 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70">
          <div className="min-w-0 pr-1 sm:pr-2 flex-1">
            <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-tight truncate">
              {formatPartyName(customer.name, language)}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 font-mono mt-0.5 truncate">
              {customer.whatsappNumber} {customer.notes && `• ${formatNotes(customer.notes, language)}`}
            </p>
          </div>
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {/* Khatabook PDF Statement Button */}
            <button
              onClick={() => setIsStatementOpen(true)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
              title="View & Download PDF Statement"
            >
              <FileText size={15} className="text-blue-600" />
              <span className="hidden sm:inline">રિપોર્ટ</span>
            </button>

            {/* Call */}
            <button
              onClick={() => window.open(`tel:${customer.whatsappNumber}`, '_self')}
              className="p-1.5 sm:p-2 rounded-full hover:bg-blue-50 text-blue-600 transition-colors"
              title="Call customer"
            >
              <Phone size={16} className="sm:w-[17px] sm:h-[17px]" />
            </button>

            {/* WhatsApp */}
            <button
              onClick={() => handleSendWhatsAppReminder(balance > 0 ? balance : 0)}
              className="p-1.5 sm:p-2 rounded-full hover:bg-emerald-50 text-emerald-600 transition-colors"
              title="Send WhatsApp Message"
            >
              <MessageCircle size={16} className="sm:w-[17px] sm:h-[17px]" />
            </button>

            {/* Edit Customer */}
            {onUpdateCustomer && (
              <button
                onClick={() => setIsEditCustomerOpen(true)}
                className="p-1.5 sm:p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                title="Edit customer details"
              >
                <Pencil size={16} className="sm:w-[17px] sm:h-[17px]" />
              </button>
            )}

            {/* Delete Customer */}
            {onDeleteCustomer && (
              <button
                onClick={() => {
                  if (window.confirm(`શું તમે ખરેખર "${customer.name}" નું ખાતું ડિલીટ કરવા માંગો છો?`)) {
                    onDeleteCustomer(customer.id);
                    onClose();
                  }
                }}
                className="p-1.5 sm:p-2 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                title="Delete customer"
              >
                <Trash2 size={16} className="sm:w-[17px] sm:h-[17px]" />
              </button>
            )}

            {/* Close */}
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors ml-0.5"
            >
              <X size={17} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </div>

        {/* Balance Card Banner with Khatabook Overview Stats */}
        <div className="p-4 sm:p-5 bg-slate-50/90 border-b border-slate-200/80">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-slate-500 block mb-0.5">
                {language === 'gu' ? 'ચોખ્ખો બાકી હિસાબ (Net Balance)' : language === 'hi' ? 'कुल बकाया हिसाब' : 'Net Outstanding Balance'}
              </span>
              <div className="text-2xl font-black">
                {balance > 0 ? (
                  <span className="text-rose-600">
                    ₹{balance.toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-bold text-rose-500">
                      ({language === 'gu' ? 'તમારે લેવાના' : language === 'hi' ? 'लेना है' : 'You Will Get'})
                    </span>
                  </span>
                ) : balance < 0 ? (
                  <span className="text-emerald-600">
                    ₹{Math.abs(balance).toLocaleString('en-IN')}{' '}
                    <span className="text-xs font-bold text-emerald-500">
                      ({language === 'gu' ? 'તમારે આપવાના' : language === 'hi' ? 'देना है' : 'You Will Give'})
                    </span>
                  </span>
                ) : (
                  <span className="text-emerald-600">
                    ₹0 <span className="text-xs font-bold text-slate-400">({language === 'gu' ? 'હિસાબ ચુકતે' : 'Settled'})</span>
                  </span>
                )}
              </div>
            </div>

            {/* Khatabook Stats Summary Badges */}
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-center">
                <span className="text-[10px] font-bold text-rose-600 uppercase block">આપ્યા (Gave)</span>
                <span className="font-bold text-rose-700 text-xs">₹{totalGave.toLocaleString('en-IN')}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <span className="text-[10px] font-bold text-emerald-600 uppercase block">લીધા (Got)</span>
                <span className="font-bold text-emerald-700 text-xs">₹{totalGot.toLocaleString('en-IN')}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">કુલ એન્ટ્રી</span>
                <span className="font-bold text-slate-700 text-xs">{dues.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Automated WhatsApp Reminder Action Banner */}
        {balance > 0 && (
          <div className="mx-4 sm:mx-5 my-2.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200/90 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <MessageCircle size={18} className="fill-white/20" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                      {language === 'gu' ? 'ઓટોમેટેડ વોટ્સએપ રીમાઇન્ડર' : 'Automated WhatsApp Reminder'}
                    </h4>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-200/70 text-emerald-800">
                      UPI QR Link
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    ₹{balance.toLocaleString('en-IN')} બાકી રકમ અને ત્વરિત UPI પેમેન્ટ લિંક સાથે
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <button
                  onClick={() => handleSendWhatsAppReminder(balance)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-sm transition-all"
                >
                  <Send size={13} />
                  <span>{language === 'gu' ? 'રીમાઇન્ડર મોકલો' : 'Send Reminder'}</span>
                </button>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-2.5 py-2 rounded-xl border border-emerald-300 text-emerald-800 hover:bg-emerald-100/60 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Toggle Message Preview"
                >
                  <span>{showPreview ? (language === 'gu' ? 'સંતાડો' : 'Hide') : (language === 'gu' ? 'મેસેજ' : 'Preview')}</span>
                  {showPreview ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>
            </div>

            {/* Expandable Preview Drawer */}
            {showPreview && (
              <div className="mt-3 pt-3 border-t border-emerald-200/80 animate-fadeIn">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider">
                    વોટ્સએપ મેસેજ પૂર્વાવલોકન (Message Preview):
                  </span>
                  <button
                    onClick={() => handleCopyMessage(balance)}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900 px-2 py-0.5 rounded bg-white border border-emerald-300"
                  >
                    {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                    <span>{copied ? 'કોપી થયું' : 'ટેક્સ્ટ કોપી કરો'}</span>
                  </button>
                </div>
                <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-xs text-slate-700 font-sans whitespace-pre-wrap leading-relaxed shadow-inner max-h-36 overflow-y-auto">
                  {previewMessage}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="px-4 sm:px-5 pt-2 pb-2 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          {/* Search box */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={language === 'gu' ? 'એન્ટ્રી શોધો (બિલ, વિગત, રકમ)...' : 'Search transactions...'}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1 overflow-x-auto">
            {(['ALL', 'GIVE', 'GET', 'PENDING', 'PAID'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
                  filter === tab
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL'
                  ? (language === 'gu' ? 'બધા' : 'All')
                  : tab === 'GIVE'
                  ? (language === 'gu' ? 'આપ્યા' : 'Gave')
                  : tab === 'GET'
                  ? (language === 'gu' ? 'લીધા' : 'Got')
                  : tab === 'PENDING'
                  ? (language === 'gu' ? 'બાકી' : 'Pending')
                  : (language === 'gu' ? 'ચુકતે' : 'Paid')}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions List with Khatabook Running Balance */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1">
          {filteredDues.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">
                {searchQuery
                  ? 'કોઈ મેળ ખાતી એન્ટ્રી મળી નથી.'
                  : (language === 'gu' ? 'ખાતાવહીમાં કોઈ વ્યવહાર એન્ટ્રી નથી.' : 'No transactions recorded.')}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                નીચે આપેલા લાલ (આપ્યા) અથવા લીલા (લીધા) બટન પર ક્લિક કરીને એન્ટ્રી ઉમેરો.
              </p>
            </div>
          ) : (
            filteredDues.map(due => {
              const isGive = due.transactionType === 'GIVE';
              const isPaid = due.status === 'paid';
              return (
                <div
                  key={due.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    isPaid
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
                  }`}
                >
                  {/* Left: Direction Icon & Note */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                        isGive ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {isGive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {due.description || (isGive ? 'ઉધાર માલ આપ્યો' : 'રકમ જમા')}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar size={11} /> {due.dueDate}
                        </span>
                        <span>• Ref: {due.transactionRef}</span>
                        {/* Khatabook Running Balance Indicator */}
                        <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold font-mono text-[10px]">
                          Bal: ₹{Math.abs(due.runningBalance).toLocaleString('en-IN')} {due.runningBalance > 0 ? 'Dr' : 'Cr'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className={`font-black text-sm block ${isGive ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {isGive ? '+' : '-'}₹{due.amountInRupees.toLocaleString('en-IN')}
                      </span>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase inline-block ${
                          isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {due.status}
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      {/* Mark as Paid / Settle button */}
                      {!isPaid && onMarkPaid && (
                        <button
                          onClick={() => onMarkPaid(due.id)}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                          title="ચુકવાઈ ગયું તરીકે માર્ક કરો"
                        >
                          <CheckCircle2 size={12} />
                          <span className="hidden sm:inline">ચુકતે</span>
                        </button>
                      )}

                      {/* Edit Due Button */}
                      {onUpdateDue && (
                        <button
                          onClick={() => setEditingDue(due)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit transaction"
                        >
                          <Pencil size={13} />
                        </button>
                      )}

                      {/* WhatsApp Reminder for this specific entry */}
                      {isGive && !isPaid && (
                        <button
                          onClick={() => handleSendWhatsAppReminder(due.amountInRupees, due.transactionRef, due.description)}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors"
                          title="Send WhatsApp Reminder for this bill"
                        >
                          <MessageCircle size={13} />
                        </button>
                      )}

                      {/* UPI QR Code */}
                      {isGive && !isPaid && (
                        <button
                          onClick={() => onOpenQr(due)}
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                          title="Generate UPI QR"
                        >
                          <QrCode size={12} />
                          <span className="hidden sm:inline">QR</span>
                        </button>
                      )}

                      {/* Delete Entry */}
                      {onDeleteDue && (
                        <button
                          onClick={() => {
                            if (window.confirm('શું તમે ખરેખર આ એન્ટ્રી ડિલીટ કરવા માંગો છો?')) {
                              onDeleteDue(due.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Khatabook Iconic Bottom Sticky Action Bar (YOU GAVE / YOU GOT) */}
        <div className="p-2.5 sm:p-4 bg-white border-t border-slate-200/90 shadow-lg grid grid-cols-2 gap-2 sm:gap-3 shrink-0">
          <button
            onClick={() => handleOpenAddEntry('GIVE')}
            className="py-2.5 sm:py-3 px-2 sm:px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white rounded-2xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-md shadow-rose-600/20 transition-all truncate"
          >
            <ArrowUpRight size={17} className="shrink-0" />
            <span className="truncate">{language === 'gu' ? 'તમે આપ્યા ₹ (GAVE)' : 'YOU GAVE ₹ (-)'}</span>
          </button>

          <button
            onClick={() => handleOpenAddEntry('GET')}
            className="py-2.5 sm:py-3 px-2 sm:px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white rounded-2xl text-[11px] sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-md shadow-emerald-600/20 transition-all truncate"
          >
            <ArrowDownRight size={17} className="shrink-0" />
            <span className="truncate">{language === 'gu' ? 'તમે લીધા ₹ (GOT)' : 'YOU GOT ₹ (+)'}</span>
          </button>
        </div>
      </div>

      {/* 1. Khatabook Quick Entry Modal */}
      {isEntryModalOpen && (
        <KhatabookEntryModal
          isOpen={isEntryModalOpen}
          customer={customer}
          initialType={entryModalType}
          language={language}
          onClose={() => setIsEntryModalOpen(false)}
          onSubmit={formData => {
            onAddDue(formData);
            setIsEntryModalOpen(false);
          }}
        />
      )}

      {/* 2. Khatabook Statement & Report Modal */}
      {isStatementOpen && (
        <KhatabookStatementModal
          isOpen={isStatementOpen}
          customer={customer}
          dues={dues}
          merchant={merchant}
          language={language}
          onClose={() => setIsStatementOpen(false)}
        />
      )}

      {/* 3. Edit Customer Details Dialog */}
      {isEditCustomerOpen && onUpdateCustomer && (
        <EditCustomerDialog
          isOpen={isEditCustomerOpen}
          customer={customer}
          onUpdate={updated => {
            onUpdateCustomer(updated);
            setIsEditCustomerOpen(false);
          }}
          onClose={() => setIsEditCustomerOpen(false)}
        />
      )}

      {/* 4. Edit Existing Due Modal */}
      {editingDue && onUpdateDue && (
        <EditDueModal
          isOpen={Boolean(editingDue)}
          due={editingDue}
          onUpdate={updated => {
            onUpdateDue(updated);
            setEditingDue(null);
          }}
          onClose={() => setEditingDue(null)}
        />
      )}
    </div>
  );
};
