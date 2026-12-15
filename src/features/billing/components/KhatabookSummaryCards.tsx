import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  FileBarChart2,
  Wallet,
} from 'lucide-react';
import { t, loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';

interface KhatabookSummaryCardsProps {
  youWillGet: number;
  youWillGive: number;
  language: AppLanguage;
  onViewDues: (type: 'give' | 'get') => void;
  onOpenReports?: () => void;
}

export const KhatabookSummaryCards: React.FC<KhatabookSummaryCardsProps> = ({
  youWillGet,
  youWillGive,
  language,
  onViewDues,
  onOpenReports,
}) => {
  const netBalance = youWillGet - youWillGive;

  return (
    <section
      id="tour-khatabook-cards"
      className="bg-[#1155CC] rounded-lg p-3 sm:p-4 shadow-sm border border-blue-700/80"
    >
      {/* Signature Khatabook Split White Card */}
      <div className="bg-white rounded-md border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="grid grid-cols-2 divide-x divide-slate-200">
          {/* Left Column: You will give (આપવાના) — Crimson Red */}
          <button
            type="button"
            onClick={() => onViewDues('get')}
            className="text-left p-3.5 sm:p-5 hover:bg-rose-50/50 active:bg-rose-50 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span className="truncate">{t('youWillGive', language)}</span>
              </span>
            </div>
            <div className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-extrabold text-rose-600 tracking-tight tabular-nums">
              <CountUp value={youWillGive} prefix="₹" />
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5 block truncate">
              {t('payablesNote', language)}
            </span>
          </button>

          {/* Right Column: You will get (લેવાના) — Emerald Green */}
          <button
            type="button"
            onClick={() => onViewDues('give')}
            className="text-left p-3.5 sm:p-5 hover:bg-emerald-50/50 active:bg-emerald-50 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 flex items-center gap-1">
                <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{t('youWillGet', language)}</span>
              </span>
            </div>
            <div className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-extrabold text-emerald-600 tracking-tight tabular-nums">
              <CountUp value={youWillGet} prefix="₹" />
            </div>
            <span className="text-[11px] text-slate-400 mt-0.5 block truncate">
              {t('receivablesNote', language)}
            </span>
          </button>
        </div>

        {/* Bottom Attached Net Balance & View Report Strip */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-slate-50/90 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Wallet className="w-4 h-4 text-[#1155CC] shrink-0" />
            <span className="text-xs font-semibold text-slate-600 truncate">
              {t('netLedgerBalance', language)}:
            </span>
            <span
              className={`text-sm font-extrabold tabular-nums whitespace-nowrap ${
                netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              <CountUp
                value={netBalance}
                prefix={netBalance >= 0 ? '+₹' : '-₹'}
              />
            </span>
          </div>

          {onOpenReports && (
            <button
              type="button"
              onClick={onOpenReports}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1155CC] hover:text-blue-800 whitespace-nowrap shrink-0 py-1 px-1.5 rounded-md hover:bg-blue-50 transition-colors"
            >
              <FileBarChart2 className="w-3.5 h-3.5" />
              <span>
                {loc(language, 'રિપોર્ટ જુઓ', 'रिपोर्ट देखें', 'VIEW REPORT')}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
