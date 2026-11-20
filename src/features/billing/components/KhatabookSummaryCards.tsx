import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { t, AppLanguage } from '../../../shared/utils/localeStrings';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { CountUp } from '../../../shared/components/CountUp';
import { TiltCard } from '../../../shared/components/TiltCard';

interface KhatabookSummaryCardsProps {
  youWillGet: number;
  youWillGive: number;
  language: AppLanguage;
  onViewDues: (type: 'give' | 'get') => void;
}

export const KhatabookSummaryCards: React.FC<KhatabookSummaryCardsProps> = ({
  youWillGet,
  youWillGive,
  language,
  onViewDues,
}) => {
  const netBalance = youWillGet - youWillGive;

  return (
    <div id="tour-khatabook-cards" className="space-y-3">
      {/* Top 2 Spotlight + Tilt KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
        {/* You Will Get Card (લેવાના) - Emerald Variant */}
        <TiltCard maxTilt={5}>
          <SpotlightCard
            variant="emerald"
            onClick={() => onViewDues('give')}
            className="cursor-pointer p-4 sm:p-5 border-emerald-200/80 hover:border-emerald-300 hover:shadow-md transition-all duration-200 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-100 text-emerald-800">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                {t('youWillGet', language)}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center text-emerald-700 transition-colors">
                <ArrowDownLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="mt-2.5 sm:mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tracking-tight block">
                <CountUp value={youWillGet} prefix="₹" />
              </div>
              <span className="text-[11px] sm:text-xs text-slate-500 mt-1 block">
                {t('receivablesNote', language)}
              </span>
            </div>
          </SpotlightCard>
        </TiltCard>

        {/* You Will Give Card (આપવાના) - Rose Variant */}
        <TiltCard maxTilt={5}>
          <SpotlightCard
            variant="rose"
            onClick={() => onViewDues('get')}
            className="cursor-pointer p-4 sm:p-5 border-rose-200/80 hover:border-rose-300 hover:shadow-md transition-all duration-200 h-full"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-rose-100 text-rose-800">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {t('youWillGive', language)}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-50 group-hover:bg-rose-100 flex items-center justify-center text-rose-700 transition-colors">
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="mt-2.5 sm:mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-rose-700 tracking-tight block">
                <CountUp value={youWillGive} prefix="₹" />
              </div>
              <span className="text-[11px] sm:text-xs text-slate-500 mt-1 block">
                {t('payablesNote', language)}
              </span>
            </div>
          </SpotlightCard>
        </TiltCard>
      </div>

      {/* Net Summary Bar with Spotlight effect */}
      <SpotlightCard
        variant={netBalance >= 0 ? 'emerald' : 'rose'}
        className="p-3.5 sm:p-4 flex items-center justify-between border-slate-200/90 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-800 block">
              {t('netLedgerBalance', language)}
            </span>
            <span className="text-[11px] text-slate-500">
              {netBalance >= 0
                ? t('positiveInflow', language)
                : t('negativeOutflow', language)}
            </span>
          </div>
        </div>

        <div className="text-right">
          <div
            className={`text-lg sm:text-xl font-black tracking-tight ${
              netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            <CountUp
              value={netBalance}
              prefix={netBalance >= 0 ? '+₹' : '-₹'}
            />
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
};
