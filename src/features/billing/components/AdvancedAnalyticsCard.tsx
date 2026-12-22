import React, { useMemo } from 'react';
import { BarChart3, Lock, TrendingUp, Scale } from 'lucide-react';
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

  const totalIn = useMemo(
    () => trendData.reduce((sum, d) => sum + d.inAmt, 0),
    [trendData]
  );
  const totalOut = useMemo(
    () => trendData.reduce((sum, d) => sum + d.outAmt, 0),
    [trendData]
  );
  const hasTrendData = totalIn > 0 || totalOut > 0;

  const maxLineVal = Math.max(
    1,
    ...trendData.flatMap(d => [d.inAmt, d.outAmt])
  );

  // Totals & percentages for Receivables vs Payables
  const totalOutstanding = youWillGet + youWillGive;
  const maxBarVal = Math.max(1, youWillGet, youWillGive);
  const getPct = totalOutstanding > 0 ? Math.round((youWillGet / totalOutstanding) * 100) : 0;
  const givePct = totalOutstanding > 0 ? 100 - getPct : 0;
  const netBalance = youWillGet - youWillGive;

  // SVG Line Chart geometry (labels rendered inside SVG so alignment is exact at all widths)
  const chartW = 560;
  const chartH = 160;
  const padLeft = 28;
  const padRight = 28;
  const padTop = 18;
  const padBottom = 34;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;
  const baseY = padTop + plotH;
  const midY = padTop + plotH / 2;
  const stepX = trendData.length > 1 ? plotW / (trendData.length - 1) : 0;

  const getX = (idx: number) => padLeft + idx * stepX;
  const getY = (val: number) => (hasTrendData ? baseY - (val / maxLineVal) * plotH : baseY);

  const inCoords = trendData.map((d, i) => ({ x: getX(i), y: getY(d.inAmt), val: d.inAmt }));
  const outCoords = trendData.map((d, i) => ({ x: getX(i), y: getY(d.outAmt), val: d.outAmt }));

  const inPoints = inCoords.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const outPoints = outCoords.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const inAreaPath = `M ${padLeft},${baseY} L ${inCoords.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')} L ${getX(trendData.length - 1)},${baseY} Z`;
  const outAreaPath = `M ${padLeft},${baseY} L ${outCoords.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')} L ${getX(trendData.length - 1)},${baseY} Z`;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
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
              {loc(
                language,
                'છેલ્લા 7 દિવસનો કેશ ફ્લો અને લેણાં-દેણાં સરખામણી',
                'पिछले 7 दिनों का कैश फ्लो और लेन-देन तुलना',
                '7-day cash flow trend & receivables vs payables'
              )}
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

      <div
        className={`grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch ${
          !isPro ? 'opacity-50 blur-[1px] pointer-events-none select-none' : ''
        }`}
      >
        {/* Left Card: 7-Day Cash Flow Trend */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              {loc(language, 'કેશ ફ્લો ટ્રેન્ડ', 'कैश फ्लो ट्रेंड', 'Cash Flow Trend')}
            </span>

            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                {loc(language, 'આવક', 'आवक', 'In')}:{' '}
                <span className="font-mono text-slate-800">₹{totalIn.toLocaleString('en-IN')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                {loc(language, 'જાવક', 'जावक', 'Out')}:{' '}
                <span className="font-mono text-slate-800">₹{totalOut.toLocaleString('en-IN')}</span>
              </span>
            </div>
          </div>

          <div className="relative w-full">
            {!hasTrendData && (
              <div className="absolute inset-x-0 top-6 flex justify-center pointer-events-none z-10">
                <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-500 shadow-2xs">
                  {loc(
                    language,
                    'છેલ્લા 7 દિવસમાં કોઈ કેશબુક એન્ટ્રી નથી',
                    'पिछले 7 दिनों में कोई कैशबुक एंट्री नहीं',
                    'No cashbook entries in the last 7 days'
                  )}
                </span>
              </div>
            )}

            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto block"
              role="img"
              aria-label="7-day cash flow chart"
            >
              <defs>
                <linearGradient id="cashInGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="cashOutGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e11d48" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              <line x1={padLeft} y1={padTop} x2={chartW - padRight} y2={padTop} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 4" />
              <line x1={padLeft} y1={midY} x2={chartW - padRight} y2={midY} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 4" />
              <line x1={padLeft} y1={baseY} x2={chartW - padRight} y2={baseY} stroke="#cbd5e1" strokeWidth="1" />

              {/* Soft Area Fills when data exists */}
              {hasTrendData && (
                <>
                  <path d={inAreaPath} fill="url(#cashInGrad)" />
                  <path d={outAreaPath} fill="url(#cashOutGrad)" />
                </>
              )}

              {/* Cash In & Cash Out Lines (dashed red overlay when flat so green remains visible) */}
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={inPoints}
              />
              <polyline
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={hasTrendData ? undefined : '6 6'}
                points={outPoints}
              />

              {/* Day Markers */}
              {inCoords.map((p, idx) => (
                <circle
                  key={`in-${idx}`}
                  cx={p.x}
                  cy={p.y}
                  r={p.val > 0 ? 4 : 3}
                  fill={p.val > 0 ? '#059669' : '#ffffff'}
                  stroke="#059669"
                  strokeWidth="2"
                >
                  <title>{`${trendData[idx].label} • ${loc(language, 'આવક', 'आवक', 'In')}: ₹${p.val.toLocaleString('en-IN')}`}</title>
                </circle>
              ))}
              {hasTrendData &&
                outCoords.map((p, idx) =>
                  p.val > 0 ? (
                    <circle
                      key={`out-${idx}`}
                      cx={p.x}
                      cy={p.y}
                      r={4}
                      fill="#e11d48"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    >
                      <title>{`${trendData[idx].label} • ${loc(language, 'જાવક', 'जावक', 'Out')}: ₹${p.val.toLocaleString('en-IN')}`}</title>
                    </circle>
                  ) : null
                )}

              {/* Date Labels aligned directly beneath each point */}
              {trendData.map((d, idx) => (
                <text
                  key={`lbl-${idx}`}
                  x={getX(idx)}
                  y={chartH - 10}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="#64748b"
                >
                  {d.label}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Right Card: Receivables vs Payables Comparison */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-indigo-600" />
              {loc(language, 'લેવાના vs આપવાના', 'लेना बनाम देना', 'Receivables vs Payables')}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {loc(language, 'કુલ', 'कुल', 'Total')}:{' '}
              <span className="font-mono font-bold text-slate-800">
                ₹{totalOutstanding.toLocaleString('en-IN')}
              </span>
            </span>
          </div>

          <div className="space-y-4">
            {/* Receivables Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-700 inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  {loc(language, 'લેવાના (You Will Get)', 'लेने हैं (Get)', 'Receivables')}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-slate-900">
                  <span className="text-[10px] font-sans font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-1.5 py-0.5 rounded-full">
                    {getPct}%
                  </span>
                  ₹{youWillGet.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full h-3.5 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                  style={{
                    width: `${youWillGet > 0 ? Math.max(4, (youWillGet / maxBarVal) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Payables Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-rose-600 inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  {loc(language, 'આપવાના (You Will Give)', 'देने हैं (Give)', 'Payables')}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-slate-900">
                  <span className="text-[10px] font-sans font-semibold text-rose-600 bg-rose-50 border border-rose-200/70 px-1.5 py-0.5 rounded-full">
                    {givePct}%
                  </span>
                  ₹{youWillGive.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full h-3.5 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${youWillGive > 0 ? Math.max(4, (youWillGive / maxBarVal) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Net Balance Summary Footer */}
          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500">
              {netBalance > 0
                ? loc(language, 'નેટ લેણું (Net Receivable)', 'नेट लेना', 'Net Receivable')
                : netBalance < 0
                ? loc(language, 'નેટ દેણું (Net Payable)', 'नेट देना', 'Net Payable')
                : loc(language, 'નેટ બેલેન્સ (સરભર)', 'नेट बैलेंस (बराबर)', 'Net Balance (Settled)')}
            </span>
            <span
              className={`font-mono font-extrabold text-sm ${
                netBalance > 0
                  ? 'text-emerald-700'
                  : netBalance < 0
                  ? 'text-rose-600'
                  : 'text-slate-700'
              }`}
            >
              {netBalance > 0 ? '+' : netBalance < 0 ? '-' : ''}₹
              {Math.abs(netBalance).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
