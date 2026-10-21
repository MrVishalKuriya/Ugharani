import React from 'react';
import { ArrowDownLeft, ArrowUpRight, TrendingUp, Wallet, ShieldCheck } from 'lucide-react';

interface KhatabookSummaryCardsProps {
  youWillGet: number;
  youWillGive: number;
  language: 'gu' | 'hi' | 'en';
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
    <div className="space-y-3">
      {/* Top 2 Google Keep-style cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* You Will Get Card (લેવાના) */}
        <div
          onClick={() => onViewDues('give')}
          className="cursor-pointer group relative overflow-hidden bg-white hover:bg-emerald-50/30 rounded-3xl p-5 border border-emerald-200/80 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              {language === 'gu' ? 'તમારે લેવાના' : language === 'hi' ? 'आपको मिलेगा' : 'You Will Get'}
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center text-emerald-700 transition-colors">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tracking-tight block">
              ₹{youWillGet.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 mt-1 block">
              {language === 'gu'
                ? 'ગ્રાહકો પાસેથી આવવાની બાકી રકમ'
                : 'Receivables from market parties'}
            </span>
          </div>
        </div>

        {/* You Will Give Card (આપવાના) */}
        <div
          onClick={() => onViewDues('get')}
          className="cursor-pointer group relative overflow-hidden bg-white hover:bg-rose-50/30 rounded-3xl p-5 border border-rose-200/80 shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {language === 'gu' ? 'તમારે આપવાના' : language === 'hi' ? 'आपको देना है' : 'You Will Give'}
            </span>
            <div className="w-8 h-8 rounded-full bg-rose-50 group-hover:bg-rose-100 flex items-center justify-center text-rose-700 transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-700 tracking-tight block">
              ₹{youWillGive.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-500 mt-1 block">
              {language === 'gu'
                ? 'વેપારીઓને ચુકવવાની બાકી રકમ'
                : 'Payables to suppliers & partners'}
            </span>
          </div>
        </div>
      </div>

      {/* Net Summary Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-800 block">
              {language === 'gu' ? 'ચોખ્ખું ખાતાવહી બેલેન્સ (Net Position)' : 'Net Ledger Balance'}
            </span>
            <span className="text-[11px] text-slate-500">
              {netBalance >= 0
                ? (language === 'gu' ? 'ધનત્મક (ચોખ્ખો નફો/લેણું)' : 'Positive Net Inflow')
                : (language === 'gu' ? 'ઋણાત્મક (દેવું)' : 'Net Outflow')}
            </span>
          </div>
        </div>

        <div className="text-right">
          <span
            className={`text-lg font-black tracking-tight ${
              netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {netBalance >= 0 ? '+' : ''}₹{netBalance.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};
