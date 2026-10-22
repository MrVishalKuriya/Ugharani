import React from 'react';
import { DueEntity } from '../types';
import { Calendar, Phone, ArrowUpRight, ArrowDownLeft, CheckCircle2, MessageCircle, QrCode, Trash2, AlertTriangle, Pencil } from 'lucide-react';
import { formatPartyName, formatDescription, AppLanguage } from '../../../shared/utils/localeStrings';

interface DueItemCardProps {
  due: DueEntity;
  onMarkPaid: (dueId: string) => void;
  onShowQr: (due: DueEntity) => void;
  onEdit?: (due: DueEntity) => void;
  onDelete: (dueId: string) => void;
  language: AppLanguage;
}

export const DueItemCard: React.FC<DueItemCardProps> = ({
  due,
  onMarkPaid,
  onShowQr,
  onEdit,
  onDelete,
  language,
}) => {
  const isGive = due.transactionType === 'GIVE'; // Customer owes you (લેવાના)
  const isOverdue = due.status === 'overdue';
  const isPaid = due.status === 'paid';

  const formattedName = formatPartyName(due.customerName, language);
  const formattedDesc = formatDescription(due.description, language);

  const sendWhatsAppReminder = (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = due.customerPhone.replace(/[^0-9]/g, '');
    let msg = '';

    if (language === 'gu') {
      msg = `નમસ્તે ${formattedName}, ઉઘરાણી ડિજિટલ ખાતાવહી યાદી: આપની પાસે ₹${due.amountInRupees.toLocaleString('en-IN')} બાકી છે (${formattedDesc}). કૃપા કરીને સમયસર ચુકવણી કરશોજી. આભાર!`;
    } else if (language === 'hi') {
      msg = `नमस्ते ${formattedName}, उघराणी डिजिटल बहीखाता स्मरण: आपका ₹${due.amountInRupees.toLocaleString('en-IN')} का भुगतान बकाया है (${formattedDesc})। कृपया समय पर भुगतान करें। धन्यवाद!`;
    } else {
      msg = `Hello ${formattedName}, payment reminder from Ugharani Ledger: You have a pending due of ₹${due.amountInRupees.toLocaleString('en-IN')} for (${formattedDesc}). Please settle at your earliest convenience. Thank you!`;
    }

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const amountLabel = isGive
    ? (language === 'gu' ? 'લેવાની રકમ' : language === 'hi' ? 'लेने की राशि' : 'RECEIVABLE AMOUNT')
    : (language === 'gu' ? 'આપવાની રકમ' : language === 'hi' ? 'देने की राशि' : 'PAYABLE AMOUNT');

  return (
    <div
      className={`relative rounded-2xl border transition-all duration-200 p-4 bg-white hover:shadow-md ${
        isPaid
          ? 'border-emerald-200 bg-emerald-50/20 opacity-80'
          : isOverdue
          ? 'border-rose-300 bg-rose-50/20 shadow-sm'
          : 'border-slate-200 shadow-sm'
      }`}
    >
      {/* Top row: Status badges & Date */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isGive
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {isGive ? (
              <>
                <ArrowDownLeft className="w-3.5 h-3.5" />
                {language === 'gu' ? 'તમારે લેવાના' : language === 'hi' ? 'आपको मिलेगा' : 'You Will Get'}
              </>
            ) : (
              <>
                <ArrowUpRight className="w-3.5 h-3.5" />
                {language === 'gu' ? 'તમારે આપવાના' : language === 'hi' ? 'आपको देना है' : 'You Will Give'}
              </>
            )}
          </span>

          {isPaid && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              {language === 'gu' ? 'ચુકવાઈ ગયું' : language === 'hi' ? 'पूर्ण' : 'Settled'}
            </span>
          )}

          {isOverdue && !isPaid && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-700 animate-pulse">
              <AlertTriangle className="w-3 h-3 text-rose-600" />
              {language === 'gu' ? 'મુદત વીતી ગઈ' : language === 'hi' ? 'अतिदेय' : 'Overdue'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{due.dueDate}</span>
        </div>
      </div>

      {/* Middle row: Customer info & Amount */}
      <div className="flex items-start justify-between gap-3 my-2">
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-slate-900 text-base leading-tight truncate">
            {formattedName}
          </h4>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
            <Phone className="w-3 h-3 shrink-0" />
            <span>{due.customerPhone}</span>
          </div>
          {due.description && (
            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              {formattedDesc}
            </p>
          )}
        </div>

        <div className="text-right flex-shrink-0">
          <span className="text-[11px] font-medium text-slate-400 block uppercase tracking-wider">
            {amountLabel}
          </span>
          <span
            className={`text-xl font-bold tracking-tight ${
              isGive ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            ₹{due.amountInRupees.toLocaleString('en-IN')}
          </span>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            {language === 'gu' ? 'સંદર્ભ' : language === 'hi' ? 'संदर्भ' : 'Ref'}: {due.transactionRef}
          </div>
        </div>
      </div>

      {/* Bottom action row */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* WhatsApp Reminder Button */}
          {isGive && !isPaid && (
            <button
              onClick={sendWhatsAppReminder}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
              title="Send WhatsApp Reminder"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{language === 'gu' ? 'વોટ્સએપ' : language === 'hi' ? 'व्हाट्सएप' : 'WhatsApp'}</span>
            </button>
          )}

          {/* Show QR code button */}
          <button
            onClick={() => onShowQr(due)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
            title="Generate UPI QR"
          >
            <QrCode className="w-3.5 h-3.5 text-indigo-600" />
            <span>{language === 'gu' ? 'QR કોડ' : language === 'hi' ? 'QR कोड' : 'QR Code'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Mark as paid button */}
          {!isPaid && (
            <button
              onClick={() => onMarkPaid(due.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{language === 'gu' ? 'ચુકવાઈ ગયું' : language === 'hi' ? 'पूर्ण मार्क करें' : 'Mark Paid'}</span>
            </button>
          )}

          {/* Edit button */}
          {onEdit && (
            <button
              onClick={() => onEdit(due)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="Edit record"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Delete button */}
          <button
            onClick={() => onDelete(due.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Delete record"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
