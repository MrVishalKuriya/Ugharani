import React from 'react';
import { CustomerEntity } from '../../../shared/types';
import { Phone, MessageCircle, ChevronRight } from 'lucide-react';
import { formatPartyName, formatNotes, AppLanguage } from '../../../shared/utils/localeStrings';

interface CustomerCardProps {
  customer: CustomerEntity;
  balance: number;
  language?: AppLanguage;
  onClick: () => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({ customer, balance, language = 'gu', onClick }) => {
  const displayName = formatPartyName(customer.name, language);
  const displayNotes = formatNotes(customer.notes, language);
  const initial = displayName.slice(0, 2).toUpperCase();

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`tel:${customer.whatsappNumber}`, '_self');
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = customer.whatsappNumber.replace(/\+/g, '').replace(/\s+/g, '');
    let message = '';

    if (language === 'gu') {
      message = balance > 0
        ? `નમસ્તે ${displayName} જી, આપના ખાતામાં ₹${balance.toLocaleString('en-IN')} ની બાકી રકમ છે. વહેલી તકે ચૂકવવા વિનંતી. આભાર!`
        : `નમસ્તે ${displayName} જી, આપનો ખાતાવહી હિસાબ અપડેટ થયેલ છે. આભાર!`;
    } else if (language === 'hi') {
      message = balance > 0
        ? `नमस्ते ${displayName} जी, आपके खाते में ₹${balance.toLocaleString('en-IN')} का बकाया है। कृपया शीघ्र भुगतान करें। धन्यवाद!`
        : `नमस्ते ${displayName} जी, आपका बहीखाता विवरण अपडेट किया गया है। धन्यवाद!`;
    } else {
      message = balance > 0
        ? `Hello ${displayName}, reminder regarding pending balance of ₹${balance.toLocaleString('en-IN')}. Please settle at your earliest. Thank you!`
        : `Hello ${displayName}, your ledger balance has been updated. Thank you!`;
    }

    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const getBalanceBadge = () => {
    if (balance > 0) {
      const text = language === 'gu' ? 'લેવાના (Get)' : language === 'hi' ? 'लेना है' : 'WILL GET';
      return (
        <>
          <p className="font-black text-sm text-red-600 leading-tight">₹{balance.toLocaleString('en-IN')}</p>
          <span className="text-[10px] font-bold text-red-500 uppercase tracking-tight">{text}</span>
        </>
      );
    } else if (balance < 0) {
      const text = language === 'gu' ? 'આપવાના (Give)' : language === 'hi' ? 'देना है' : 'WILL GIVE';
      return (
        <>
          <p className="font-black text-sm text-green-600 leading-tight">₹{Math.abs(balance).toLocaleString('en-IN')}</p>
          <span className="text-[10px] font-bold text-green-500 uppercase tracking-tight">{text}</span>
        </>
      );
    } else {
      const text = language === 'gu' ? 'ક્લીયર' : language === 'hi' ? 'क्लियर' : 'SETTLED';
      return (
        <>
          <p className="font-bold text-sm text-emerald-600 leading-tight">₹0</p>
          <span className="text-[10px] text-gray-400 font-medium">{text}</span>
        </>
      );
    }
  };

  return (
    <div
      onClick={onClick}
      className={`p-3.5 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#1e1f20] hover:shadow-sm flex items-center justify-between gap-3 ${
        balance > 0
          ? 'border-red-200 dark:border-red-950/60 hover:border-red-300'
          : balance < 0
          ? 'border-green-200 dark:border-green-950/60 hover:border-green-300'
          : 'border-gray-200 dark:border-neutral-700 hover:border-gray-300'
      }`}
    >
      {/* Left: Avatar & Details */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0 border ${
            balance > 0
              ? 'bg-red-50 dark:bg-red-950/30 text-red-600 border-red-200 dark:border-red-900'
              : balance < 0
              ? 'bg-green-50 dark:bg-green-950/30 text-green-600 border-green-200 dark:border-green-900'
              : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 border-gray-200 dark:border-neutral-700'
          }`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">{displayName}</h4>
          <p className="text-xs text-gray-500 truncate">{customer.whatsappNumber}</p>
          {displayNotes && <p className="text-[11px] text-gray-400 truncate">{displayNotes}</p>}
        </div>
      </div>

      {/* Right: Balance & Action Icons */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          {getBalanceBadge()}
        </div>

        {/* 1-Tap Quick Action Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleCall}
            title="Call"
            className="p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-600 dark:text-blue-400 transition-colors"
          >
            <Phone size={16} />
          </button>
          <button
            onClick={handleWhatsApp}
            title="WhatsApp Reminder"
            className="p-2 rounded-full hover:bg-green-50 dark:hover:bg-green-950/40 text-green-600 dark:text-green-400 transition-colors"
          >
            <MessageCircle size={16} />
          </button>
          <ChevronRight size={16} className="text-gray-300 dark:text-neutral-700" />
        </div>
      </div>
    </div>
  );
};
