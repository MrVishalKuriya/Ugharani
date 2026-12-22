import React from 'react';
import { CustomerEntity } from '../../../shared/types';
import { Phone, MessageCircle, ChevronRight } from 'lucide-react';
import { formatPartyName, formatNotes, getAvatarInitials, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';
import { MatchedUserProfile } from '../../../shared/lib/userNotificationService';

interface CustomerCardProps {
  customer: CustomerEntity;
  balance: number;
  language?: AppLanguage;
  variant?: 'card' | 'row';
  matchedProfile?: MatchedUserProfile;
  onClick: () => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  balance,
  language = 'gu',
  variant = 'card',
  matchedProfile,
  onClick,
}) => {
  const displayName = formatPartyName(customer.name, language);
  const rawNotes = formatNotes(customer.notes, language);
  const cleanNotes = rawNotes && rawNotes.trim() !== '-' ? rawNotes.trim() : '';
  const rawPhone = (customer.whatsappNumber || '').trim();
  const cleanPhoneDisplay = rawPhone && rawPhone !== '-' && !/^0+$/.test(rawPhone.replace(/\D/g, '')) ? rawPhone : '';
  const subtitleParts = [cleanPhoneDisplay, cleanNotes].filter(Boolean);
  const initial = getAvatarInitials(displayName, 2);

  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`tel:${customer.whatsappNumber}`, '_self');
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const digits = (customer.whatsappNumber || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    let message = '';

    if (language === 'gu') {
      message =
        balance > 0
          ? `નમસ્તે ${displayName} જી, આપના ખાતામાં ₹${balance.toLocaleString('en-IN')} ની બાકી રકમ છે. વહેલી તકે ચૂકવવા વિનંતી. આભાર!`
          : `નમસ્તે ${displayName} જી, આપનો ખાતાવહી હિસાબ અપડેટ થયેલ છે. આભાર!`;
    } else if (language === 'hi') {
      message =
        balance > 0
          ? `नमस्ते ${displayName} जी, आपके खाते में ₹${balance.toLocaleString('en-IN')} का बकाया है। कृपया शीघ्र भुगतान करें। धन्यवाद!`
          : `नमस्ते ${displayName} जी, आपका बहीखाता विवरण अपडेट किया गया है। धन्यवाद!`;
    } else {
      message =
        balance > 0
          ? `Hello ${displayName}, reminder regarding pending balance of ₹${balance.toLocaleString('en-IN')}. Please settle at your earliest. Thank you!`
          : `Hello ${displayName}, your ledger balance has been updated. Thank you!`;
    }

    const url = waPhone
      ? `https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(message)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Khatabook India Standard Color Semantics:
  // balance > 0 = You'll Get (લેવાના / Receivable) -> Emerald Green
  // balance < 0 = You'll Give (આપવાના / Payable)   -> Crimson Red
  const renderBalance = () => {
    if (balance > 0) {
      const label =
        language === 'gu'
          ? 'લેવાના'
          : language === 'hi'
          ? 'लेना है'
          : "You'll get";
      return (
        <>
          <div className="font-extrabold text-sm sm:text-base text-emerald-600 leading-tight tabular-nums">
            <CountUp value={balance} prefix="₹" />
          </div>
          <span className="text-[11px] font-semibold text-emerald-600/90 block mt-0.5">
            {label}
          </span>
        </>
      );
    }

    if (balance < 0) {
      const label =
        language === 'gu'
          ? 'આપવાના'
          : language === 'hi'
          ? 'देना है'
          : "You'll give";
      return (
        <>
          <div className="font-extrabold text-sm sm:text-base text-rose-600 leading-tight tabular-nums">
            <CountUp value={Math.abs(balance)} prefix="₹" />
          </div>
          <span className="text-[11px] font-semibold text-rose-600/90 block mt-0.5">
            {label}
          </span>
        </>
      );
    }

    const label =
      language === 'gu' ? 'ક્લીયર' : language === 'hi' ? 'क्लियर' : 'Settled';
    return (
      <>
        <div className="font-bold text-sm text-slate-600 leading-tight tabular-nums">₹0</div>
        <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
          {label}
        </span>
      </>
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={
        variant === 'row'
          ? 'group bg-white hover:bg-blue-50/35 active:bg-blue-50/60 px-3.5 py-3 cursor-pointer transition-colors flex items-center justify-between gap-3'
          : 'group bg-white hover:bg-blue-50/35 border border-slate-200 hover:border-blue-300 rounded-lg px-3.5 py-3 cursor-pointer transition-colors flex items-center justify-between gap-3 shadow-2xs'
      }
    >
      {/* Left: Crisp Avatar & Party Info */}
      <div className="flex items-center gap-3 min-w-0">
        {matchedProfile?.photoUrl ? (
          <div className="relative w-10 h-10 shrink-0">
            <img
              src={matchedProfile.photoUrl}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              alt={matchedProfile.businessName || matchedProfile.displayName}
              onError={(e) => {
                const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  matchedProfile.displayName || displayName
                )}&background=1155cc&color=ffffff`;
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
              className="w-10 h-10 rounded-full object-cover border border-blue-200 bg-white"
            />
            <span
              title={matchedProfile.businessName || matchedProfile.displayName}
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#1155CC] border-2 border-white"
            />
          </div>
        ) : (
          <div
            className={`w-10 h-10 rounded-md flex items-center justify-center font-bold text-xs shrink-0 border ${
              balance > 0
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : balance < 0
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-blue-50 text-[#1155CC] border-blue-200/80'
            }`}
          >
            {initial}
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h4 className="font-bold text-sm text-slate-900 truncate group-hover:text-[#1155CC] transition-colors">
              {displayName}
            </h4>
            {(customer.creditLimit ?? 0) > 0 && balance > (customer.creditLimit ?? 0) && (
              <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold whitespace-nowrap shrink-0">
                {language === 'gu'
                  ? 'લિમિટ પાર'
                  : language === 'hi'
                  ? 'सीमा पार'
                  : 'Over Limit'}
              </span>
            )}
          </div>
          {subtitleParts.length > 0 && (
            <p className="text-xs text-slate-500 truncate tabular-nums mt-0.5">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Right: Amount + Quick Call / WhatsApp */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right min-w-[74px]">{renderBalance()}</div>

        <div className="flex items-center gap-0.5 pl-1 border-l border-slate-100">
          <button
            type="button"
            onClick={handleCall}
            title="Call"
            aria-label={`Call ${displayName}`}
            className="w-10 h-10 rounded-md hover:bg-blue-50 text-[#1155CC] active:scale-95 flex items-center justify-center transition-all"
          >
            <Phone size={15} />
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            title="WhatsApp Reminder"
            aria-label={`WhatsApp ${displayName}`}
            className="w-10 h-10 rounded-md hover:bg-emerald-50 text-emerald-600 active:scale-95 flex items-center justify-center transition-all"
          >
            <MessageCircle size={15} />
          </button>
          <ChevronRight
            size={16}
            className="text-slate-300 group-hover:text-slate-500 hidden sm:block transition-colors"
          />
        </div>
      </div>
    </div>
  );
};
