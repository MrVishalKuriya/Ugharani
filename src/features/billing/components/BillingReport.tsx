import React from 'react';
import { DueEntity, PaymentRecordEntity, CustomerEntity } from '../../../shared/types';
import { FileSpreadsheet, CheckCircle2, Clock, TrendingUp, Wallet } from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { CountUp } from '../../../shared/components/CountUp';
import { MagneticButton } from '../../../shared/components/MagneticButton';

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
  const totalReceivable = dues
    .filter(d => d.transactionType === 'GIVE')
    .reduce((sum, d) => sum + d.amountInRupees, 0);

  const totalCollected = payments.reduce((sum, p) => sum + p.amountRupees, 0);

  const totalPayable = dues
    .filter(d => d.transactionType === 'GET')
    .reduce((sum, d) => sum + d.amountInRupees, 0);

  const exportCsv = () => {
    let csv = 'ID,Party Name,Phone,Type,Amount (INR),Due Date,Status,Ref\n';
    dues.forEach(d => {
      csv += `"${d.id}","${d.customerName}","${d.customerPhone}","${d.transactionType}",${d.amountInRupees},"${d.dueDate}","${d.status}","${d.transactionRef}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ugharani_ledger_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Header and Download Button */}
      <SpotlightCard
        variant="default"
        className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
      >
        <div>
          <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight">
            {loc(language, 'નાણાકીય અહેવાલ અને ખાતાવહી ઓડિટ', 'वित्तीय रिपोर्ट एवं बहीखाता ऑडिट', 'Financial Billing & Ledger Report')}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {loc(language, 'કુલ વસૂલાત દર, બાકી રહેલ રકમ અને સંગઠિત વિશ્લેષણ', 'कुल वसूली दर, बकाया राशि एवं विश्लेषण', 'Collection recovery rate, payment audit, and CSV export')}
          </p>
        </div>

        <MagneticButton
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{loc(language, 'Excel / CSV રિપોર્ટ ડાઉનલોડ', 'Excel / CSV रिपोर्ट डाउनलोड', 'Export CSV Report')}</span>
        </MagneticButton>
      </SpotlightCard>

      {/* Metrics Grid with Spotlight Cards & CountUp */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Total Collected */}
        <SpotlightCard variant="emerald" className="p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ વસૂલાત (Collected)', 'कुल वसूली (Collected)', 'Total Received')}
            </span>
            <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 block tracking-tight">
            <CountUp value={totalCollected} prefix="₹" />
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
            {payments.length} {loc(language, 'સફળ વ્યવહારો', 'सफल लेन-देन', 'verified settlements')}
          </span>
        </SpotlightCard>

        {/* Total Receivable */}
        <SpotlightCard variant="blue" className="p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ લેવાના (Receivable)', 'कुल लेना है (Receivable)', 'Market Receivables')}
            </span>
            <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-700 block tracking-tight">
            <CountUp value={totalReceivable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {dues.filter(d => d.transactionType === 'GIVE').length} {loc(language, 'ગ્રાહક એન્ટ્રીઓ', 'ग्राहक प्रविष्टियां', 'active due entries')}
          </span>
        </SpotlightCard>

        {/* Total Payable */}
        <SpotlightCard variant="rose" className="p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ આપવાના (Payable)', 'कुल देना है (Payable)', 'Supplier Payables')}
            </span>
            <div className="w-7 h-7 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-700 block tracking-tight">
            <CountUp value={totalPayable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {dues.filter(d => d.transactionType === 'GET').length} {loc(language, 'વેપારી ચૂકવણીઓ', 'व्यापारी भुगतान', 'pending payables')}
          </span>
        </SpotlightCard>
      </div>

      {/* Breakdown by party summary */}
      <SpotlightCard variant="default" className="p-5 sm:p-6 shadow-xs">
        <h4 className="font-bold text-slate-900 text-sm sm:text-base mb-3 flex items-center gap-2">
          <Wallet className="w-4 h-4 text-blue-600" />
          <span>{loc(language, 'ગ્રાહક મુજબ સંગ્રહ વિશ્લેષણ', 'पार्टी अनुसार बहीखाता विवरण', 'Party-wise Ledger Overview')}</span>
        </h4>
        <div className="divide-y divide-slate-100">
          {customers.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              {loc(language, 'કોઈ પાર્ટી નોંધાયેલ નથી', 'कोई पार्टी दर्ज नहीं है', 'No parties recorded yet')}
            </p>
          ) : (
            customers.map(c => {
              const partyDues = dues.filter(d => d.customerId === c.id);
              const partyOwes = partyDues
                .filter(d => d.transactionType === 'GIVE' && d.status !== 'paid')
                .reduce((s, d) => s + d.amountInRupees, 0);

              return (
                <div key={c.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-50/50 px-2 rounded-xl transition-colors">
                  <div>
                    <span className="font-bold text-slate-900 block text-sm">{formatPartyName(c.name, language)}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{c.whatsappNumber}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">{loc(language, 'બાકી લેણું', 'बकाया', 'Pending')}</span>
                    <span
                      className={`font-black text-sm sm:text-base ${
                        partyOwes > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {partyOwes > 0 ? (
                        <CountUp value={partyOwes} prefix="₹" />
                      ) : (
                        loc(language, 'ચુકતે (Settled)', 'चुकता', 'Settled')
                      )}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </SpotlightCard>
    </div>
  );
};
