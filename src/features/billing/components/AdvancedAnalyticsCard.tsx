import React, { useMemo } from 'react';
import { BarChart3, Lock, TrendingUp } from 'lucide-react';
import { CashbookEntry } from '../../../shared/types';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface AdvancedAnalyticsCardProps {
  isPro: boolean;
  youWillGet: number;
  youWillGive: number;
  cashbookEntries: CashbookEntry[];
  language: AppLanguage;
  onUnlockPro?: () => void;
}

export const AdvancedAnalyticsCard: React.FC<AdvancedAnalyticsCardProps> = ({
  isPro,
  youWillGet,
  youWillGive,
  cashbookEntries,
  language,
  onUnlockPro,
}) => {
  // Build last 7 dates cash flow series (Cash In vs Cash Out)
  const trendData = useMemo(() => {
    const map = new Map<string, { label: string; inAmt: number; outAmt: number }>();
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      map.set(iso, { label, inAmt: 0, outAmt: 0 });
    }
    for (const entry of cashbookEntries) {
      const bucket = map.get(entry.date);
      if (bucket) {
        if (entry.type === 'AAVAK') bucket.inAmt += entry.amount;
        else bucket.outAmt += entry.amount;
      }
    }
    return Array.from(map.values());
  }, [cashbookEntries]);

  const maxLineVal = Math.max(
    1,
    ...trendData.flatMap(d => [d.inAmt, d.outAmt])
  );
  const maxBarVal = Math.max(1, youWillGet, youWillGive);

  // SVG Line Chart points
  const chartW = 320;
  const chartH = 110;
  const padX = 12;
  const padY = 12;
  const stepX = trendData.length > 1 ? (chartW - padX * 2) / (trendData.length - 1) : 0;

  const toPoint = (idx: number, val: number) => {
    const x = padX + idx * stepX;
    const y = chartH - padY - (val / maxLineVal) * (chartH - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const inPoints = trendData.map((d, i) => toPoint(i, d.inAmt)).join(' ');
  const outPoints = trendData.map((d, i) => toPoint(i, d.outAmt)).join(' ');

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                {loc(language, 'એડવાન્સ એનાલિટિક્સ', 'एडवांस एनालिटिक्स', 'Advanced Analytics')}
              </h3>
              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              {loc(language, 'છેલ્લા 7 દિવસનો કેશ ફ્લો અને લેણાં-દેણાં સરખામણી', 'पिछले 7 दिनों का कैश फ्लो और लेन-देन तुलना', '7-day cash flow trend & receivables vs payables')}
            </p>
          </div>
        </div>

        {!isPro && onUnlockPro && (
          <button
            type="button"
            onClick={onUnlockPro}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-amber-950 text-xs font-extrabold shrink-0"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{loc(language, 'PRO અનલૉક', 'PRO अनलॉक', 'Unlock Pro')}</span>
          </button>
        )}
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 ${!isPro ? 'opacity-50 blur-[1px] pointer-events-none select-none' : ''}`}>
        {/* Line Chart: 7-Day Cash Flow Trend */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              {loc(language, 'કેશ ફ્લો ટ્રેન્ડ (Line)', 'कैश फ्लो ट्रेंड (Line)', 'Cash Flow Trend (Line)')}
            </span>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                {loc(language, 'આવક', 'आवक', 'In')}
              </span>
              <span className="inline-flex items-center gap-1 text-rose-600">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {loc(language, 'જાવક', 'जावक', 'Out')}
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-28 overflow-visible">
            <line x1={padX} y1={chartH - padY} x2={chartW - padX} y2={chartH - padY} stroke="#e2e8f0" strokeWidth="1" />
            <line x1={padX} y1={chartH / 2} x2={chartW - padX} y2={chartH / 2} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
            <polyline fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={inPoints} />
            <polyline fill="none" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={outPoints} />
          </svg>

          <div className="flex justify-between text-[10px] text-slate-400 font-medium px-1">
            {trendData.map((d, idx) => (
              <span key={idx}>{d.label}</span>
            ))}
          </div>
        </div>

        {/* Bar Chart: Receivables vs Payables Comparison */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3.5 space-y-3">
          <span className="text-xs font-bold text-slate-700 block">
            {loc(language, 'લેવાના vs આપવાના (Bar)', 'लेना बनाम देना (Bar)', 'Receivables vs Payables (Bar)')}
          </span>

          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-emerald-700">{loc(language, 'લેવાના (You Will Get)', 'लेने हैं (Get)', 'Receivables')}</span>
                <span className="font-mono text-slate-900">₹{youWillGet.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full h-4 bg-slate-200/70 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(youWillGet > 0 ? 6 : 0, (youWillGet / maxBarVal) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-rose-600">{loc(language, 'આપવાના (You Will Give)', 'देने हैं (Give)', 'Payables')}</span>
                <span className="font-mono text-slate-900">₹{youWillGive.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full h-4 bg-slate-200/70 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(youWillGive > 0 ? 6 : 0, (youWillGive / maxBarVal) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
