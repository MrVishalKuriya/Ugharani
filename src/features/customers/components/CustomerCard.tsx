import React from 'react';
import { CustomerEntity } from '../../../shared/types';
import { Phone, MessageCircle, ChevronRight } from 'lucide-react';
import { formatPartyName, formatNotes, AppLanguage } from '../../../shared/utils/localeStrings';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { CountUp } from '../../../shared/components/CountUp';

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
          <div className="font-extrabold text-sm sm:text-base text-rose-600 leading-tight">
            <CountUp value={balance} prefix="₹" />
          </div>
          <span className="text-[10px] font-bold text-rose-500 uppercase tracking-tight">{text}</span>
        </>
      );
    } else if (balance < 0) {
      const text = language === 'gu' ? 'આપવાના (Give)' : language === 'hi' ? 'देना है' : 'WILL GIVE';
      return (
        <>
          <div className="font-extrabold text-sm sm:text-base text-emerald-600 leading-tight">
            <CountUp value={Math.abs(balance)} prefix="₹" />
          </div>
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-tight">{text}</span>
        </>
      );
    } else {
      const text = language === 'gu' ? 'ક્લીયર' : language === 'hi' ? 'क्लियर' : 'SETTLED';
      return (
        <>
          <p className="font-bold text-sm text-slate-700 leading-tight">₹0</p>
          <span className="text-[10px] text-slate-400 font-medium">{text}</span>
        </>
      );
    }
  };

  const cardVariant = balance > 0 ? 'rose' : balance < 0 ? 'emerald' : 'default';

  return (
    <SpotlightCard
      variant={cardVariant}
      onClick={onClick}
      className={`p-3.5 sm:p-4 rounded-2xl cursor-pointer hover:shadow-md transition-all flex items-center justify-between gap-3 ${
        balance > 0
          ? 'border-rose-200/90 hover:border-rose-300'
          : balance < 0
          ? 'border-emerald-200/90 hover:border-emerald-300'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      {/* Left: Avatar & Details */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 border shadow-xs transition-transform group-hover:scale-105 ${
            balance > 0
              ? 'bg-rose-50 text-rose-600 border-rose-200'
              : balance < 0
              ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-sm text-slate-900 truncate">{displayName}</h4>
          <p className="text-xs text-slate-500 truncate">{customer.whatsappNumber}</p>
          {displayNotes && <p className="text-[11px] text-slate-400 truncate mt-0.5">{displayNotes}</p>}
        </div>
      </div>

      {/* Right: Balance & Action Icons */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="text-right">
          {getBalanceBadge()}
        </div>

        {/* 1-Tap Quick Action Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleCall}
            title="Call"
            className="p-2 rounded-xl hover:bg-blue-50 text-blue-600 active:scale-90 transition-transform"
          >
            <Phone size={15} />
          </button>
          <button
            onClick={handleWhatsApp}
            title="WhatsApp Reminder"
            className="p-2 rounded-xl hover:bg-emerald-50 text-emerald-600 active:scale-90 transition-transform"
          >
            <MessageCircle size={15} />
          </button>
          <ChevronRight size={16} className="text-slate-300" />
        </div>
      </div>
    </SpotlightCard>
  );
};
