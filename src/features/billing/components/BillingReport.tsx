import React from 'react';
import { DueEntity, PaymentRecordEntity, CustomerEntity } from '../../../shared/types';
import { Download, FileSpreadsheet, PieChart, TrendingUp, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">
            {loc(language, 'નાણાકીય અહેવાલ અને ખાતાવહી ઓડિટ', 'वित्तीय रिपोर्ट एवं बहीखाता ऑडिट', 'Financial Billing & Ledger Report')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {loc(language, 'કુલ વસૂલાત દર, બાકી રહેલ રકમ અને સંગઠિત વિશ્લેષણ', 'कुल वसूली दर, बकाया राशि एवं विश्लेषण', 'Collection recovery rate, payment audit, and CSV export')}
          </p>
        </div>

        <button
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md transition-all"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>{loc(language, 'Excel / CSV રિપોર્ટ ડાઉનલોડ', 'Excel / CSV रिपोर्ट डाउनलोड', 'Export CSV Report')}</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ વસૂલાત (Collected)', 'कुल वसूली (Collected)', 'Total Received')}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-slate-900 block">
            ₹{totalCollected.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
            {payments.length} {loc(language, 'સફળ વ્યવહારો', 'सफल लेन-देन', 'verified settlements')}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ લેવાના (Receivable)', 'कुल लेना है (Receivable)', 'Market Receivables')}
            </span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-blue-700 block">
            ₹{totalReceivable.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {dues.filter(d => d.transactionType === 'GIVE').length} {loc(language, 'ગ્રાહક એન્ટ્રીઓ', 'ग्राहक प्रविष्टियां', 'active due entries')}
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ આપવાના (Payable)', 'कुल देना है (Payable)', 'Supplier Payables')}
            </span>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <span className="text-2xl font-black text-rose-700 block">
            ₹{totalPayable.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {dues.filter(d => d.transactionType === 'GET').length} {loc(language, 'વેપારી ચૂકવણીઓ', 'व्यापारी भुगतान', 'pending payables')}
          </span>
        </div>
      </div>

      {/* Breakdown by party summary */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
        <h4 className="font-bold text-slate-900 text-sm mb-3">
          {loc(language, 'ગ્રાહક મુજબ સંગ્રહ વિશ્લેષણ', 'पार्टी अनुसार बहीखाता विवरण', 'Party-wise Ledger Overview')}
        </h4>
        <div className="divide-y divide-slate-100">
          {customers.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              {loc(language, 'કોઈ પાર્ટી નોંધાયેલ નથી', 'कोई पार्टी दर्ज नहीं है', 'No parties recorded yet')}
            </p>
          ) : (
            customers.map(c => {
              const partyDues = dues.filter(d => d.customerId === c.id);
              const partyOwes = partyDues
                .filter(d => d.transactionType === 'GIVE' && d.status !== 'paid')
                .reduce((s, d) => s + d.amountInRupees, 0);

              return (
                <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block text-sm">{formatPartyName(c.name, language)}</span>
                    <span className="text-slate-400 font-mono">{c.whatsappNumber}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">{loc(language, 'બાકી લેણું', 'बकाया', 'Pending')}</span>
                    <span
                      className={`font-bold text-sm ${
                        partyOwes > 0 ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {partyOwes > 0 ? `₹${partyOwes.toLocaleString('en-IN')}` : loc(language, 'ચુકતે', 'चुकता', 'Settled')}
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
