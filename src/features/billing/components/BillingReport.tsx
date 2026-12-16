import React, { useMemo } from 'react';
import { DueEntity, PaymentRecordEntity, CustomerEntity } from '../../../shared/types';
import { FileSpreadsheet, CheckCircle2, Clock, TrendingUp, Wallet } from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';
import { computePortfolioLedger } from '../../../shared/utils/ledgerCalculations';

interface BillingReportProps {
  dues: DueEntity[];
  payments: PaymentRecordEntity[];
  customers: CustomerEntity[];
  language: AppLanguage;
}

export const BillingReport: React.FC<BillingReportProps> = ({
  dues,
  payments,
  customers,
  language,
}) => {
  const portfolio = useMemo(
    () => computePortfolioLedger(customers, dues),
    [customers, dues]
  );

  const totalReceivable = portfolio.totalYouWillGet;
  const totalCollected = payments.reduce((sum, p) => sum + p.amountRupees, 0);
  const totalPayable = portfolio.totalYouWillGive;

  const exportCsv = () => {
    let csv = 'ID,Party Name,Phone,Type,Amount (INR),Due Date,Status,Ref\n';
    dues.forEach(d => {
      const safeName = (d.customerName || '').replace(/"/g, '""');
      csv += `"${d.id}","${safeName}","${d.customerPhone}","${d.transactionType}",${d.amountInRupees},"${d.dueDate}","${d.status}","${d.transactionRef}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ugharani_ledger_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Header & CSV Export Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="min-w-0">
          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
            {loc(language, 'નાણાકીય અહેવાલ અને ખાતાવહી ઓડિટ', 'वित्तीय रिपोर्ट एवं बहीखाता ऑडिट', 'Financial Billing & Ledger Report')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {loc(language, 'કુલ વસૂલાત દર, બાકી રહેલ રકમ અને Excel / CSV રિપોર્ટ', 'कुल वसूली दर, बकाया राशि एवं विश्लेषण', 'Collection audit, pending balances, and CSV export')}
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white font-bold text-xs shadow-xs whitespace-nowrap transition-colors shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 shrink-0" />
          <span>{loc(language, 'Excel / CSV ડાઉનલોડ', 'Excel / CSV डाउनलोड', 'Export CSV Report')}</span>
        </button>
      </div>

      {/* 3-Column Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ વસૂલાત', 'कुल वसूली', 'Total Received')}
            </span>
            <div className="w-8 h-8 rounded-md bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums tracking-tight">
            <CountUp value={totalCollected} prefix="₹" />
          </div>
          <span className="text-[11px] text-[#15803D] font-semibold mt-1 block tabular-nums">
            {payments.length} {loc(language, 'સફળ વ્યવહારો', 'सफल लेन-देन', 'verified settlements')}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ લેવાના', 'कुल लेना है', 'Receivables')}
            </span>
            <div className="w-8 h-8 rounded-md bg-blue-50 text-[#1155CC] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#1155CC] tabular-nums tracking-tight">
            <CountUp value={totalReceivable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
            {dues.filter(d => d.transactionType === 'GIVE' && d.status !== 'paid').length}{' '}
            {loc(language, 'બાકી એન્ટ્રીઓ', 'बकाया प्रविष्टियां', 'unpaid entries')}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ આપવાના', 'कुल देना है', 'Payables')}
            </span>
            <div className="w-8 h-8 rounded-md bg-rose-50 text-[#D92D20] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#D92D20] tabular-nums tracking-tight">
            <CountUp value={totalPayable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
            {dues.filter(d => d.transactionType === 'GET' && d.status !== 'paid').length}{' '}
            {loc(language, 'ચૂકવણીઓ', 'भुगतान', 'payable entries')}
          </span>
        </div>
      </div>

      {/* Party-wise Breakdown Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-4 py-3 bg-[#EEF2F6] border-b border-slate-200 flex items-center justify-between">
          <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#1155CC]" />
            <span>{loc(language, 'પાર્ટી મુજબ બાકી હિસાબ', 'पार्टी अनुसार बहीखाता विवरण', 'Party-wise Balance Summary')}</span>
          </h4>
          <span className="text-[11px] font-bold text-slate-500 tabular-nums">{customers.length}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {customers.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              {loc(language, 'કોઈ પાર્ટી નોંધાયેલ નથી', 'कोई पार्टी दर्ज नहीं है', 'No parties recorded yet')}
            </p>
          ) : (
            customers.map(c => {
              const net = portfolio.customerBalances.get(c.id) || 0;

              return (
                <div
                  key={c.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 block text-sm truncate">
                      {formatPartyName(c.name, language)}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px] tabular-nums">
                      {c.whatsappNumber}
                      {c.partyType === 'SUPPLIER' ? ` · ${loc(language, 'વેપારી', 'सप्लायर', 'Supplier')}` : ''}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      {net > 0
                        ? loc(language, 'લેવાના', 'लेना है', "You'll Get")
                        : net < 0
                        ? loc(language, 'આપવાના', 'देना है', "You'll Give")
                        : loc(language, 'ચુકતે', 'चुकता', 'Settled')}
                    </span>
                    <span
                      className={`font-extrabold text-sm sm:text-base tabular-nums ${
                        net > 0 ? 'text-[#15803D]' : net < 0 ? 'text-[#D92D20]' : 'text-slate-500'
                      }`}
                    >
                      {net !== 0 ? (
                        <CountUp value={Math.abs(net)} prefix="₹" />
                      ) : (
                        '₹0'
                      )}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
