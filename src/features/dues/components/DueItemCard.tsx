import React from 'react';
import { DueEntity } from '../types';
import {
  Calendar,
  Phone,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  MessageCircle,
  QrCode,
  Trash2,
  AlertTriangle,
  Pencil,
} from 'lucide-react';
import { formatPartyName, formatDescription, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';
import { triggerConfetti } from '../../../shared/utils/confetti';

interface DueItemCardProps {
  due: DueEntity;
  onMarkPaid: (dueId: string) => void;
  onShowQr: (due: DueEntity) => void;
  onEdit?: (due: DueEntity) => void;
  onDelete: (dueId: string) => void;
  onCardClick?: () => void;
  language: AppLanguage;
}

export const DueItemCard: React.FC<DueItemCardProps> = ({
  due,
  onMarkPaid,
  onShowQr,
  onEdit,
  onDelete,
  onCardClick,
  language,
}) => {
  const isGive = due.transactionType === 'GIVE'; // Customer owes you (You Will Get / લેવાના)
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

  const handleMarkPaidClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerConfetti();
    onMarkPaid(due.id);
  };

  return (
    <div
      onClick={onCardClick}
      className={`group relative bg-white rounded-xl border border-l-4 transition-all duration-200 p-4 flex flex-col justify-between ${
        onCardClick ? 'cursor-pointer' : ''
      } ${
        isPaid
          ? 'border-emerald-200 border-l-emerald-500 bg-emerald-50/25 hover:border-emerald-300 hover:shadow-md'
          : !isGive || isOverdue
          ? 'border-rose-200 border-l-rose-500 shadow-xs hover:border-rose-300 hover:bg-rose-50/30 hover:shadow-md'
          : 'border-slate-200 border-l-emerald-500 shadow-xs hover:border-emerald-300 hover:bg-emerald-50/30 hover:shadow-md'
      }`}
    >
      <div>
        {/* Top Row: Direction Label + Status + Due Date */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                isGive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                  : 'bg-rose-50 text-rose-700 border border-rose-200/80'
              }`}
            >
              {isGive ? (
                <>
                  <ArrowDownLeft className="w-3 h-3" />
                  {language === 'gu'
                    ? 'લેવાના'
                    : language === 'hi'
                    ? 'लेना है'
                    : "You'll get"}
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-3 h-3" />
                  {language === 'gu'
                    ? 'આપવાના'
                    : language === 'hi'
                    ? 'देना है'
                    : "You'll give"}
                </>
              )}
            </span>

            {isPaid && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {language === 'gu'
                  ? 'આપી દીધા (ચુકતે)'
                  : language === 'hi'
                  ? 'पूर्ण'
                  : 'Settled'}
              </span>
            )}

            {isOverdue && !isPaid && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-[11px] font-bold text-rose-700 border border-rose-200">
                <AlertTriangle className="w-3 h-3 text-rose-600" />
                {language === 'gu' ? 'મુદત વીતી' : language === 'hi' ? 'अतिदेय' : 'Overdue'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[11px] text-slate-500 tabular-nums shrink-0">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{due.dueDate}</span>
          </div>
        </div>

        {/* Middle Row: Party Name + Amount */}
        <div className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-tight truncate">
              {formattedName}
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 tabular-nums">
              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{due.customerPhone}</span>
            </div>
            {due.description && (
              <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                {formattedDesc}
              </p>
            )}
          </div>

          <div className="text-right shrink-0">
            <div
              className={`text-lg sm:text-xl font-extrabold tracking-tight tabular-nums ${
                isPaid
                  ? 'text-slate-500 line-through'
                  : isGive
                  ? 'text-emerald-600'
                  : 'text-rose-600'
              }`}
            >
              <CountUp value={due.amountInRupees} prefix="₹" />
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
              #{due.transactionRef}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {isGive && !isPaid && (
            <button
              type="button"
              onClick={sendWhatsAppReminder}
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
              title="Send WhatsApp Reminder"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onShowQr(due)}
            className="min-h-[34px] w-9 inline-flex items-center justify-center rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            title="Generate UPI QR"
          >
            <QrCode className="w-4 h-4 text-[#1155CC]" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 ml-auto">
          {!isPaid && (
            <button
              type="button"
              onClick={handleMarkPaidClick}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow active:scale-95 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {!isGive
                  ? language === 'gu'
                    ? 'ચૂકવ્યું'
                    : language === 'hi'
                    ? 'चुकाया'
                    : 'Paid'
                  : language === 'gu'
                  ? 'ચુકવાઈ ગયું'
                  : language === 'hi'
                  ? 'पूर्ण करें'
                  : 'Mark Paid'}
              </span>
            </button>
          )}

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(due)}
              className="w-8 h-8 rounded-md text-slate-400 hover:text-[#1155CC] hover:bg-blue-50 flex items-center justify-center transition-colors"
              title="Edit record"
              aria-label="Edit record"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(due.id)}
            className="w-8 h-8 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
            title="Delete record"
            aria-label="Delete record"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
