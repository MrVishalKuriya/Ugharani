import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CustomerEntity, DueEntity, UserAccount } from '../../../shared/types';
import { DueFormData } from '../../dues/types';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  MessageSquare,
  Calendar,
  Copy,
  Check,
  QrCode,
  Pencil,
  Trash2,
  Search,
  FileText,
  CheckCircle2,
  MoreVertical,
  X,
  ChevronRight,
  AlertTriangle,
  Image as ImageIcon,
} from 'lucide-react';
import { EditCustomerDialog } from './EditCustomerDialog';
import { KhatabookEntryModal } from './KhatabookEntryModal';
import { KhatabookStatementModal } from './KhatabookStatementModal';
import { EditDueModal } from '../../dues/components/EditDueModal';
import { formatPartyName, formatNotes, getAvatarInitials, loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { computePartyLedger } from '../../../shared/utils/ledgerCalculations';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';
import { MatchedUserProfile } from '../../../shared/lib/userNotificationService';

interface CustomerDetailModalProps {
  customer: CustomerEntity;
  dues: DueEntity[];
  balance: number;
  merchant?: UserAccount;
  matchedProfile?: MatchedUserProfile;
  language?: AppLanguage;
  onClose: () => void;
  onAddDue: (formData: DueFormData) => void;
  onUpdateDue?: (updated: DueEntity) => void;
  onDeleteDue?: (dueId: string) => void;
  onMarkPaid?: (dueId: string) => void;
  onSettleBalance?: (customer: CustomerEntity, amount: number) => void;
  onOpenQr: (due: DueEntity) => void;
  onUpdateCustomer?: (updated: CustomerEntity) => void;
  onDeleteCustomer?: (id: string) => void;
}

function formatKhatabookDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0].slice(-2);
  const monthIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  const day = parseInt(parts[2], 10);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (isNaN(day) || isNaN(monthIdx)) return dateStr;
  return `${String(day).padStart(2, '0')} ${months[monthIdx]} ${year}`;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  dues,
  balance,
  merchant,
  matchedProfile,
  language = 'gu',
  onClose,
  onAddDue,
  onUpdateDue,
  onDeleteDue,
  onMarkPaid,
  onSettleBalance,
  onOpenQr,
  onUpdateCustomer,
  onDeleteCustomer,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'GIVE' | 'GET' | 'PENDING' | 'PAID'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [expandedDueId, setExpandedDueId] = useState<string | null>(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isConfirmSettleOpen, setIsConfirmSettleOpen] = useState(false);

  // Sub-modal states
  const [isEditCustomerOpen, setIsEditCustomerOpen] = useState(false);
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [entryModalType, setEntryModalType] = useState<'GIVE' | 'GET'>('GIVE');
  const [isStatementOpen, setIsStatementOpen] = useState(false);
  const [editingDue, setEditingDue] = useState<DueEntity | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  const displayName = formatPartyName(customer.name, language);
  const rawNotes = formatNotes(customer.notes, language);
  const displayNotes = rawNotes && rawNotes.trim() !== '-' ? rawNotes.trim() : '';
  const initials = getAvatarInitials(displayName || customer.name || 'P', 2);
  const cleanPhone = customer.whatsappNumber.replace(/[^0-9]/g, '');
  const merchantName = merchant?.businessName || merchant?.displayName || 'વેપારી ખાતાવહી';
  const merchantVpa = merchant?.upiVpa || merchant?.upiId || 'merchant@okaxis';

  // Unified double-entry ledger math (guarantees totalGave - totalGot === netBalance === runningBalance)
  const partyLedger = useMemo(() => computePartyLedger(dues), [dues]);
  const effectiveBalance = dues.length > 0 ? partyLedger.netBalance : balance;
  const totalGave = partyLedger.totalGave;
  const totalGot = partyLedger.totalGot;

  // Latest unpaid GIVE entry (used for collection due date & UPI QR)
  const latestUnpaidGiveDue = useMemo(() => {
    const unpaid = dues
      .filter(d => d.transactionType === 'GIVE' && d.status !== 'paid')
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
    return unpaid[0] || null;
  }, [dues]);

  // Display newest entries at top while keeping chronological running balance
  const duesWithRunningBalance = useMemo(() => {
    return [...partyLedger.rowsWithRunningBalance].reverse();
  }, [partyLedger]);

  const filteredDues = useMemo(() => {
    return duesWithRunningBalance.filter(d => {
      if (filter === 'GIVE' && d.transactionType !== 'GIVE') return false;
      if (filter === 'GET' && d.transactionType !== 'GET') return false;
      if (filter === 'PENDING' && d.status === 'paid') return false;
      if (filter === 'PAID' && d.status !== 'paid') return false;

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
        `नमस्ते *${customer.name}* जी,\n\n` +
        `*${merchantName}* के यहाँ आपका बकाया हिसाब:\n` +
        `*कुल बकाया राशि: ${amountStr}*\n` +
        (dueDesc ? `*विवरण:* ${dueDesc}\n` : '') +
        `\n*UPI द्वारा तुरंत भुगतान लिंक:*\n${upiLink}\n\n` +
        `*व्यापारी UPI ID:* ${merchantVpa}\n` +
        `भुगतान के बाद कृपया स्क्रीनशॉट साझा करें। धन्यवाद!`
      );
    }

    if (language === 'en') {
      return (
        `Hello *${customer.name}*,\n\n` +
        `Payment Reminder from *${merchantName}*:\n` +
        `*Total Amount Due: ${amountStr}*\n` +
        (dueDesc ? `*Note:* ${dueDesc}\n` : '') +
        `\n*Pay directly via UPI:*\n${upiLink}\n\n` +
        `*Merchant UPI ID:* ${merchantVpa}\n` +
        `Please share the payment screenshot once completed. Thank you!`
      );
    }

    return (
      `નમસ્તે *${customer.name}* જી,\n\n` +
      `*${merchantName}* ખાતે આપનો બાકી વ્યવહાર હિસાબ:\n` +
      `*કુલ બાકી રકમ: ${amountStr}*\n` +
      (dueDesc ? `*વિગત:* ${dueDesc}\n` : '') +
      `\n*UPI દ્વારા તુરંત ચુકવણી લિંક:*\n${upiLink}\n\n` +
      `*વેપારી UPI ID:* ${merchantVpa}\n` +
      `ચુકવણી પૂર્ણ થયા પછી સ્ક્રીનશોટ મોકલવા વિનંતી. આભાર!`
    );
  };

  const constructSmsBody = (amount: number) => {
    const amountStr = `Rs.${amount.toLocaleString('en-IN')}`;
    if (language === 'gu') {
      return `${merchantName} ખાતાબુક યાદી: આપના ${amountStr} બાકી છે. UPI ID: ${merchantVpa} પર ચુકવણી કરવા વિનંતી.`;
    }
    if (language === 'hi') {
      return `${merchantName} खाताबुक रिमाइंडर: आपका ${amountStr} बकाया है। UPI ID: ${merchantVpa} पर भुगतान करें।`;
    }
    return `Reminder from ${merchantName}: Your balance of ${amountStr} is pending. Pay via UPI ID: ${merchantVpa}.`;
  };

  const handleSendWhatsAppReminder = (amount: number, dueRef?: string, dueDesc?: string) => {
    const message = constructWhatsAppMessage(amount, dueRef, dueDesc);
    const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSendSmsReminder = () => {
    const body = constructSmsBody(effectiveBalance > 0 ? effectiveBalance : 0);
    window.location.href = `sms:${customer.whatsappNumber}?body=${encodeURIComponent(body)}`;
  };

  const handleOpenBalanceQr = () => {
    if (latestUnpaidGiveDue) {
      onOpenQr(latestUnpaidGiveDue);
      return;
    }
    const fallbackAmount = effectiveBalance > 0 ? effectiveBalance : 0;
    const syntheticDue: DueEntity = {
      id: `bal_${customer.id}`,
      userId: customer.userId,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.whatsappNumber,
      amountInRupees: fallbackAmount,
      transactionType: 'GIVE',
      description: `${merchantName} Net Balance`,
      dueDate: getLocalTodayDateStr(),
      status: 'pending',
      transactionRef: `BAL${Date.now().toString().slice(-6)}`,
      createdAt: getLocalTodayDateStr(),
    };
    onOpenQr(syntheticDue);
  };

  const handleCopyMessage = (amount: number) => {
    const message = constructWhatsAppMessage(amount);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(message).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateCollectionDate = (nextDate: string) => {
    if (!nextDate || !latestUnpaidGiveDue || !onUpdateDue) return;
    onUpdateDue({
      ...latestUnpaidGiveDue,
      dueDate: nextDate,
    });
    setIsDatePickerOpen(false);
  };

  const handleOpenAddEntry = (type: 'GIVE' | 'GET') => {
    setEntryModalType(type);
    setIsEntryModalOpen(true);
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMoreMenuOpen) {
          setIsMoreMenuOpen(false);
        } else if (!isEntryModalOpen && !isStatementOpen && !isEditCustomerOpen && !editingDue) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isMoreMenuOpen, isEntryModalOpen, isStatementOpen, isEditCustomerOpen, editingDue]);

  const previewMessage = constructWhatsAppMessage(effectiveBalance > 0 ? effectiveBalance : 0);

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-[#F3F5F9] sm:bg-slate-900/55 sm:backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
    >
      <div className="w-full h-[100dvh] sm:h-[92dvh] sm:max-w-2xl sm:rounded-lg bg-[#F3F5F9] sm:shadow-2xl sm:border sm:border-slate-200 flex flex-col overflow-hidden">
        {/* 1. Authentic Khatabook Deep Blue Party Top Bar */}
        <header className="bg-[#1155CC] text-white px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-11 h-11 rounded-md hover:bg-white/10 active:bg-white/20 flex items-center justify-center shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (onUpdateCustomer) setIsEditCustomerOpen(true);
              }}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left py-1 rounded-md hover:bg-white/10 px-1 transition-colors"
            >
              {matchedProfile?.photoUrl ? (
                <img
                  src={matchedProfile.photoUrl}
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  alt={matchedProfile.businessName || matchedProfile.displayName}
                  onError={(e) => {
                    const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      matchedProfile.displayName || displayName
                    )}&background=ffffff&color=1155cc`;
                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                  }}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-white/50 shrink-0 bg-white"
                />
              ) : (
                <div className="w-9 h-9 rounded-md bg-white text-[#1155CC] font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-[15px] leading-tight truncate text-white">
                  {displayName}
                </h2>
                <div className="flex items-center gap-1 text-[11px] text-blue-100 truncate mt-0.5">
                  <span className="tabular-nums truncate">{customer.whatsappNumber}</span>
                  {onUpdateCustomer && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 font-medium text-white/90 shrink-0">
                        {loc(language, 'પ્રોફાઇલ', 'प्रोफ़ाइल', 'View settings')}
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-0.5 shrink-0 relative">
            <button
              type="button"
              onClick={() => {
                window.location.href = `tel:${customer.whatsappNumber}`;
              }}
              aria-label="Call party"
              className="w-11 h-11 rounded-md hover:bg-white/10 active:bg-white/20 flex items-center justify-center transition-colors"
            >
              <Phone className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsMoreMenuOpen(prev => !prev)}
              aria-label="Party options"
              className="w-11 h-11 rounded-md hover:bg-white/10 active:bg-white/20 flex items-center justify-center transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {isMoreMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsMoreMenuOpen(false)}
                />
                <div className="absolute right-1 top-12 z-50 w-52 bg-white text-slate-800 rounded-md shadow-xl border border-slate-200 py-1 text-xs font-semibold">
                  {onUpdateCustomer && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        setIsEditCustomerOpen(true);
                      }}
                      className="w-full px-3.5 py-2.5 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                    >
                      <Pencil className="w-4 h-4 text-slate-500" />
                      <span>{loc(language, 'પાર્ટી વિગત સુધારો', 'पार्टी विवरण संपादित करें', 'Edit Party Profile')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsStatementOpen(true);
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                  >
                    <FileText className="w-4 h-4 text-[#1155CC]" />
                    <span>{loc(language, 'PDF સ્ટેટમેન્ટ રિપોર્ટ', 'PDF स्टेटमेंट रिपोर्ट', 'PDF Statement Report')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsPreviewOpen(prev => !prev);
                    }}
                    className="w-full px-3.5 py-2.5 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                  >
                    <Copy className="w-4 h-4 text-emerald-600" />
                    <span>{loc(language, 'રિમાઇન્ડર મેસેજ જુઓ', 'रिमाइंडर मैसेज देखें', 'Preview / Copy Reminder')}</span>
                  </button>
                  {onDeleteCustomer && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        onDeleteCustomer(customer.id);
                        onClose();
                      }}
                      className="w-full px-3.5 py-2.5 hover:bg-rose-50 text-rose-600 border-t border-slate-100 flex items-center gap-2.5 text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{loc(language, 'પાર્ટી ડિલીટ કરો', 'पार्टी हटाएं', 'Delete Party')}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </header>

        {/* 2. Khatabook Blue Shelf cradling White Net Balance + Collection Date Card */}
        <div className="bg-[#1155CC] px-3 pb-3 pt-0.5 shrink-0">
          <div className="bg-white rounded-md border border-blue-950/10 overflow-hidden shadow-xs">
            {/* Balance Summary Row */}
            <div className="px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-700">
                  {effectiveBalance > 0
                    ? loc(language, 'તમારે લેવાના', 'आपको लेने हैं', 'You will get')
                    : effectiveBalance < 0
                    ? loc(language, 'તમારે આપવાના', 'आपको देने हैं', 'You will give')
                    : loc(language, 'હિસાબ ચુકતે', 'हिसाब चुकता', 'Settled up')}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums truncate">
                  {loc(language, 'આપ્યા', 'दिए', 'Gave')} ₹{totalGave.toLocaleString('en-IN')}
                  {' · '}
                  {loc(language, 'લીધા', 'लिए', 'Got')} ₹{totalGot.toLocaleString('en-IN')}
                  {displayNotes ? ` · ${displayNotes}` : ''}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <div
                  className={`text-xl sm:text-2xl font-extrabold tabular-nums shrink-0 ${
                    effectiveBalance > 0
                      ? 'text-emerald-600'
                      : effectiveBalance < 0
                      ? 'text-rose-600'
                      : 'text-slate-600'
                  }`}
                >
                  ₹{Math.abs(effectiveBalance).toLocaleString('en-IN')}
                </div>

                {effectiveBalance !== 0 && onSettleBalance && !isConfirmSettleOpen && (
                  <button
                    type="button"
                    onClick={() => setIsConfirmSettleOpen(true)}
                    className="px-2.5 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold whitespace-nowrap transition-colors"
                  >
                    {loc(language, 'ચુકતે કરો', 'चुकता करें', 'Settle')}
                  </button>
                )}
              </div>
            </div>

            {/* Credit Limit Utilization Bar & Over-Limit Alert */}
            {(customer.creditLimit ?? 0) > 0 && effectiveBalance > 0 && (
              (() => {
                const limit = customer.creditLimit ?? 0;
                const pct = Math.min(100, Math.round((effectiveBalance / limit) * 100));
                const isOver = effectiveBalance > limit;
                const isHigh = !isOver && pct >= 80;
                return (
                  <div
                    className={`px-3.5 py-2 border-t ${
                      isOver
                        ? 'bg-rose-50 border-rose-200'
                        : isHigh
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-slate-50/70 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isOver
                            ? 'text-rose-700'
                            : isHigh
                            ? 'text-amber-800'
                            : 'text-slate-600'
                        }`}
                      >
                        {isOver && <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
                        <span>
                          {isOver
                            ? loc(
                                language,
                                `ક્રેડિટ લિમિટ પાર (+₹${(effectiveBalance - limit).toLocaleString('en-IN')})`,
                                `क्रेडिट सीमा पार (+₹${(effectiveBalance - limit).toLocaleString('en-IN')})`,
                                `Over credit limit (+₹${(effectiveBalance - limit).toLocaleString('en-IN')})`
                              )
                            : loc(language, 'ક્રેડિટ લિમિટ ઉપયોગ', 'क्रेडिट सीमा उपयोग', 'Credit limit used')}
                        </span>
                      </span>
                      <span className="tabular-nums text-slate-700">
                        ₹{effectiveBalance.toLocaleString('en-IN')} / ₹{limit.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all ${
                          isOver ? 'bg-rose-600' : isHigh ? 'bg-amber-500' : 'bg-[#1155CC]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })()
            )}

            {/* 1-Tap Full Balance Settlement Confirmation Bar */}
            {effectiveBalance !== 0 && onSettleBalance && isConfirmSettleOpen && (
              <div className="px-3.5 py-2.5 border-t border-emerald-200 bg-emerald-50 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900">
                  {loc(
                    language,
                    `સંપૂર્ણ ₹${Math.abs(effectiveBalance).toLocaleString('en-IN')} બાકી હિસાબ ચુકતે (Paid) કરવો છે?`,
                    `क्या पूरा ₹${Math.abs(effectiveBalance).toLocaleString('en-IN')} बकाया हिसाब चुकता करना है?`,
                    `Mark full ₹${Math.abs(effectiveBalance).toLocaleString('en-IN')} balance as settled?`
                  )}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsConfirmSettleOpen(false)}
                    className="px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 text-[11px] font-bold hover:bg-slate-50"
                  >
                    {loc(language, 'ના', 'नहीं', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSettleBalance(customer, effectiveBalance);
                      setIsConfirmSettleOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{loc(language, 'હા, ચુકતે કરો', 'हाँ, चुकता करें', 'Confirm Settle')}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Khatabook Collection Reminder / Due Date Strip */}
            {effectiveBalance > 0 && latestUnpaidGiveDue && onUpdateDue && (
              <div className="px-3.5 py-2 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 text-xs text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                  <span className="truncate font-medium">
                    {loc(language, 'ઉઘરાણી તારીખ:', 'वसूली तारीख:', 'Collection date:')}{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {formatKhatabookDate(latestUnpaidGiveDue.dueDate)}
                    </strong>
                  </span>
                </div>

                {isDatePickerOpen ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="date"
                      defaultValue={latestUnpaidGiveDue.dueDate}
                      onChange={e => handleUpdateCollectionDate(e.target.value)}
                      className="px-2 py-1 text-xs border border-blue-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#1155CC]"
                    />
                    <button
                      type="button"
                      onClick={() => setIsDatePickerOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(true)}
                    className="text-[11px] font-bold text-[#1155CC] hover:text-blue-800 whitespace-nowrap shrink-0 py-1 px-1.5"
                  >
                    {loc(language, 'તારીખ સેટ કરો', 'तारीख बदलें', 'SET DATE')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3. Authentic Khatabook 4-Button Icon Action Strip (Report · WhatsApp · SMS · UPI QR) */}
        <div className="bg-white border-b border-slate-200 grid grid-cols-4 divide-x divide-slate-100 shrink-0">
          <button
            type="button"
            onClick={() => setIsStatementOpen(true)}
            className="min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 hover:bg-blue-50/50 active:bg-blue-50 transition-colors"
          >
            <FileText className="w-[18px] h-[18px] text-[#1155CC]" />
            <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
              {loc(language, 'રિપોર્ટ', 'रिपोर्ट', 'Report')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSendWhatsAppReminder(effectiveBalance > 0 ? effectiveBalance : 0)}
            className="min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 hover:bg-emerald-50/50 active:bg-emerald-50 transition-colors"
          >
            <MessageCircle className="w-[18px] h-[18px] text-emerald-600" />
            <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
              {loc(language, 'રીમાઇન્ડર', 'रिमाइंडर', 'Reminder')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSendSmsReminder}
            className="min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 hover:bg-sky-50/50 active:bg-sky-50 transition-colors"
          >
            <MessageSquare className="w-[18px] h-[18px] text-sky-600" />
            <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
              SMS
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenBalanceQr}
            className="min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 hover:bg-indigo-50/50 active:bg-indigo-50 transition-colors"
          >
            <QrCode className="w-[18px] h-[18px] text-indigo-600" />
            <span className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
              {loc(language, 'UPI QR', 'UPI QR', 'Pay / QR')}
            </span>
          </button>
        </div>

        {/* Optional Reminder Preview Drawer (only when toggled from More menu) */}
        {isPreviewOpen && (
          <div className="bg-emerald-50/70 border-b border-emerald-200 px-3.5 py-2.5 shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-emerald-900">
                {loc(language, 'WhatsApp રિમાઇન્ડર મેસેજ', 'WhatsApp रिमाइंडर संदेश', 'WhatsApp Reminder Preview')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopyMessage(effectiveBalance > 0 ? effectiveBalance : 0)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-emerald-300 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? loc(language, 'કોપી થયું', 'कॉपी हुआ', 'Copied') : loc(language, 'કોપી', 'कॉपी', 'Copy')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-1 text-emerald-700 hover:text-emerald-950"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-2.5 bg-white rounded-md border border-emerald-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-28 overflow-y-auto">
              {previewMessage}
            </div>
          </div>
        )}

        {/* 4. Compact Filter & Search Strip */}
        <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 shrink-0">
          {isSearchOpen ? (
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={loc(language, 'વિગત, બિલ કે રકમ શોધો...', 'विवरण, बिल या राशि खोजें...', 'Search details, bill or amount...')}
                  className="w-full pl-8 pr-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-1 focus:ring-[#1155CC] focus:bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIsSearchOpen(false);
                }}
                className="px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                {loc(language, 'રદ', 'रद्द', 'Done')}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5">
                {(['ALL', 'GIVE', 'GET', 'PENDING', 'PAID'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition-colors ${
                      filter === tab
                        ? 'bg-[#1155CC] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab === 'ALL'
                      ? loc(language, 'બધા', 'सभी', 'All')
                      : tab === 'GIVE'
                      ? loc(language, 'આપ્યા', 'दिए', 'Gave')
                      : tab === 'GET'
                      ? loc(language, 'લીધા', 'लिए', 'Got')
                      : tab === 'PENDING'
                      ? loc(language, 'બાકી', 'बकाया', 'Pending')
                      : loc(language, 'ચુકતે', 'चुकता', 'Paid')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search entries"
                className="w-8 h-8 rounded-md hover:bg-slate-100 text-slate-500 hover:text-[#1155CC] flex items-center justify-center shrink-0 transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* 5. ICONIC KHATABOOK 3-COLUMN LEDGER HEADER (ENTRIES | YOU GAVE | YOU GOT) */}
        <div className="bg-[#EEF2F6] border-b border-slate-200 grid grid-cols-12 items-center text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
          <div className="col-span-6 px-3 py-2">
            {loc(language, 'એન્ટ્રી', 'एंट्री', 'ENTRIES')} ({filteredDues.length})
          </div>
          <div className="col-span-3 px-2.5 py-2 text-right text-rose-600">
            {loc(language, 'તમે આપ્યા', 'आपने दिए', 'YOU GAVE')}
          </div>
          <div className="col-span-3 px-2.5 py-2 text-right text-emerald-700">
            {loc(language, 'તમે લીધા', 'आपने लिए', 'YOU GOT')}
          </div>
        </div>

        {/* 6. KHATABOOK 3-COLUMN PASSBOOK ENTRIES TABLE */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-[#F3F5F9]">
          {filteredDues.length === 0 ? (
            <div className="text-center py-14 px-6">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-700">
                {searchQuery
                  ? loc(language, 'કોઈ મેળ ખાતી એન્ટ્રી મળી નથી', 'कोई मिलती एंट्री नहीं मिली', 'No matching entries found')
                  : loc(language, 'હજુ સુધી કોઈ વ્યવહાર એન્ટ્રી નથી', 'अभी तक कोई लेन-देन नहीं है', 'No transactions yet')}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                {loc(
                  language,
                  'નીચે આપેલા લાલ (તમે આપ્યા ₹) અથવા લીલા (તમે લીધા ₹) બટનથી પહેલી એન્ટ્રી ઉમેરો.',
                  'नीचे दिए लाल (आपने दिए ₹) या हरे (आपने लिए ₹) बटन से पहली एंट्री जोड़ें।',
                  'Tap YOU GAVE ₹ or YOU GOT ₹ below to record your first entry.'
                )}
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white divide-y divide-slate-200 border-b border-slate-200">
                {filteredDues.map(due => {
                  const isGive = due.transactionType === 'GIVE';
                  const isPaid = due.status === 'paid';
                  const isExpanded = expandedDueId === due.id;

                  return (
                    <div key={due.id}>
                      {/* 3-Column Khatabook Ledger Row */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setExpandedDueId(isExpanded ? null : due.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedDueId(isExpanded ? null : due.id);
                          }
                        }}
                        className={`grid grid-cols-12 items-stretch cursor-pointer transition-colors ${
                          isExpanded ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Column 1: Date, Running Balance & Details */}
                        <div className="col-span-6 px-3 py-3 flex flex-col justify-center min-w-0">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 tabular-nums">
                            <span className="font-semibold text-slate-600">
                              {formatKhatabookDate(due.dueDate)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Bal. ₹{Math.abs(due.runningBalance).toLocaleString('en-IN')}
                            </span>
                            {isPaid && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold">
                                  <Check className="w-3 h-3" />
                                  {loc(language, 'ચુકતે', 'पूर्ण', 'Paid')}
                                </span>
                              </>
                            )}
                          </div>

                          <p className="text-[13px] font-semibold text-slate-900 leading-snug mt-1 break-words line-clamp-2">
                            {due.description ||
                              (isGive
                                ? loc(language, 'ઉધાર માલ આપ્યો', 'उधार सामान दिया', 'Credit Given')
                                : loc(language, 'રકમ જમા મળી', 'राशि जमा मिली', 'Payment Received'))}
                          </p>
                          {due.receiptImageUrl && (
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                setPreviewReceiptUrl(due.receiptImageUrl!);
                              }}
                              className="mt-1.5 w-fit inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1155CC] text-[10px] font-bold transition-colors"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>{loc(language, 'બિલ ફોટો', 'बिल फोटो', 'Bill Photo')}</span>
                            </button>
                          )}
                        </div>

                        {/* Column 2: YOU GAVE (Soft Pink Column Tint) */}
                        <div className="col-span-3 px-2.5 py-3 bg-rose-50/55 border-l border-slate-100 flex items-center justify-end">
                          {isGive && (
                            <span
                              className={`text-sm sm:text-[15px] font-extrabold tabular-nums text-right ${
                                isPaid ? 'text-rose-400 line-through' : 'text-rose-600'
                              }`}
                            >
                              ₹{due.amountInRupees.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        {/* Column 3: YOU GOT (Crisp White / Soft Emerald) */}
                        <div className="col-span-3 px-2.5 py-3 border-l border-slate-100 flex items-center justify-end">
                          {!isGive && (
                            <span className="text-sm sm:text-[15px] font-extrabold text-emerald-600 tabular-nums text-right">
                              ₹{due.amountInRupees.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Expandable Khatabook Row Action Bar */}
                      {isExpanded && (
                        <div className="bg-slate-50 border-t border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-slate-500">
                            #{due.transactionRef}
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {!isPaid && onMarkPaid && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  onMarkPaid(due.id);
                                  setExpandedDueId(null);
                                }}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{loc(language, 'ચુકતે કરો', 'चुकता करें', 'Mark Paid')}</span>
                              </button>
                            )}

                            {isGive && !isPaid && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  handleSendWhatsAppReminder(due.amountInRupees, due.transactionRef, due.description);
                                }}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-emerald-300 text-emerald-700 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </button>
                            )}

                            {isGive && !isPaid && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  onOpenQr(due);
                                }}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-blue-300 text-[#1155CC] text-xs font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>QR</span>
                              </button>
                            )}

                            {onUpdateDue && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  setEditingDue(due);
                                }}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-blue-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{loc(language, 'સુધારો', 'एडिट', 'Edit')}</span>
                              </button>
                            )}

                            {onDeleteDue && (
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  onDeleteDue(due.id);
                                  setExpandedDueId(null);
                                }}
                                className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-white border border-slate-200 hover:border-rose-300 text-rose-600 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{loc(language, 'ડિલીટ', 'हटाएं', 'Delete')}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-center text-[11px] text-slate-400 py-3 px-4">
                {loc(
                  language,
                  'કોઈપણ એન્ટ્રી પર ક્લિક કરો — ચુકતે, સુધારો, QR અથવા ડિલીટ કરવા માટે',
                  'किसी भी एंट्री पर टैप करें — चुकता, एडिट, QR या डिलीट करने के लिए',
                  'Tap any entry to mark paid, edit, share UPI QR, or delete'
                )}
              </p>
            </>
          )}
        </div>

        {/* 7. FLUSH AUTHENTIC KHATABOOK BOTTOM ACTION BAR (YOU GAVE ₹ | YOU GOT ₹) */}
        <div className="bg-white border-t border-slate-200 px-3 py-2.5 sm:px-4 sm:py-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenAddEntry('GIVE')}
            className="min-h-[48px] px-3 bg-[#D92D20] hover:bg-red-700 active:scale-[0.98] text-white rounded-md font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-xs transition-all"
          >
            <span className="truncate">
              {loc(language, 'તમે આપ્યા ₹', 'आपने दिए ₹', 'YOU GAVE ₹')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddEntry('GET')}
            className="min-h-[48px] px-3 bg-[#15803D] hover:bg-emerald-700 active:scale-[0.98] text-white rounded-md font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-xs transition-all"
          >
            <span className="truncate">
              {loc(language, 'તમે લીધા ₹', 'आपने लिए ₹', 'YOU GOT ₹')}
            </span>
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
          language={language}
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
          language={language}
          onUpdate={updated => {
            onUpdateDue(updated);
            setEditingDue(null);
          }}
          onClose={() => setEditingDue(null)}
        />
      )}

      {/* 5. Bill Photo / Receipt Lightbox Preview */}
      {previewReceiptUrl && (
        <div
          onClick={() => setPreviewReceiptUrl(null)}
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-lg overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-4 py-3 bg-[#1155CC] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ImageIcon className="w-4 h-4" />
                <span>{loc(language, 'બિલ ફોટો / રસીદ', 'बिल फोटो / रसीद', 'Bill Photo / Receipt')}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceiptUrl(null)}
                aria-label="Close receipt preview"
                className="w-8 h-8 rounded-md hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-900 flex items-center justify-center max-h-[80vh] overflow-auto">
              <img
                src={previewReceiptUrl}
                alt="Bill receipt full view"
                className="max-w-full max-h-[74vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
