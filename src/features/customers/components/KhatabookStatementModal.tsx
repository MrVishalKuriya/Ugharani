import React, { useState, useMemo } from 'react';
import { CustomerEntity, DueEntity, UserAccount } from '../../../shared/types';
import { ArrowLeft, Printer, Share2 } from 'lucide-react';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';
import { formatPartyName, loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface KhatabookStatementModalProps {
  isOpen: boolean;
  customer: CustomerEntity;
  dues: DueEntity[];
  merchant?: UserAccount;
  language?: AppLanguage;
  onClose: () => void;
}

export const KhatabookStatementModal: React.FC<KhatabookStatementModalProps> = ({
  isOpen,
  customer,
  dues,
  merchant,
  language = 'gu',
  onClose,
}) => {
  const [dateFilter, setDateFilter] = useState<'ALL' | 'THIS_MONTH' | 'LAST_30'>('ALL');

  const filteredDues = useMemo(() => {
    const now = new Date();
    const sorted = [...dues].sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );

    if (dateFilter === 'THIS_MONTH') {
      const year = now.getFullYear();
      const month = now.getMonth();
      return sorted.filter(d => {
        const itemDate = new Date(d.dueDate);
        return itemDate.getFullYear() === year && itemDate.getMonth() === month;
      });
    }

    if (dateFilter === 'LAST_30') {
      const past30 = new Date();
      past30.setDate(past30.getDate() - 30);
      return sorted.filter(d => new Date(d.dueDate) >= past30);
    }

    return sorted;
  }, [dues, dateFilter]);

  const { ledgerRows, totalGiven, totalReceived, closingBalance } = useMemo(() => {
    let running = 0;
    let given = 0;
    let received = 0;

    const rows = filteredDues.map(d => {
      const isGive = d.transactionType === 'GIVE';
      if (isGive) {
        given += d.amountInRupees;
        if (d.status !== 'paid') {
          running += d.amountInRupees;
        }
      } else {
        received += d.amountInRupees;
        running -= d.amountInRupees;
      }
      return {
        ...d,
        runningBalance: running,
      };
    });

    return {
      ledgerRows: rows,
      totalGiven: given,
      totalReceived: received,
      closingBalance: running,
    };
  }, [filteredDues]);

  if (!isOpen) return null;

  const displayName = formatPartyName(customer.name, language);
  const merchantName = merchant?.businessName || merchant?.displayName || 'વેપારી ખાતાવહી';
  const merchantVpa = merchant?.upiVpa || merchant?.upiId || 'merchant@okaxis';
  const upiQrUri = buildUpiUri({
    payeeVpa: merchantVpa,
    payeeName: merchantName,
    amount: closingBalance > 0 ? closingBalance : undefined,
    transactionNote: `Statement Settlement for ${customer.name}`,
  });

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = customer.whatsappNumber.replace(/[^0-9]/g, '');
    const amountStr = `₹${Math.abs(closingBalance).toLocaleString('en-IN')}`;
    const statusText =
      closingBalance > 0
        ? loc(language, 'બાકી લેવાના', 'बाकी लेने हैं', 'You will get')
        : closingBalance < 0
        ? loc(language, 'આપવાના', 'देने हैं', 'You will give')
        : loc(language, 'ચુકતે', 'चुकता', 'Settled');

    const text =
      `*ખાતાવહી હિસાબ સ્ટેટમેન્ટ (Ledger Statement)*\n` +
      `*વેપારી:* ${merchantName}\n` +
      `*ગ્રાહક:* ${customer.name}\n` +
      `*તારીખ:* ${new Date().toLocaleDateString('en-IN')}\n\n` +
      `*તમે આપ્યા (Gave):* ₹${totalGiven.toLocaleString('en-IN')}\n` +
      `*તમે લીધા (Got):* ₹${totalReceived.toLocaleString('en-IN')}\n` +
      `*આખર બાકી શિલ્લક (Net Balance):* ${amountStr} (${statusText})\n\n` +
      (closingBalance > 0 ? `*UPI ચુકવણી લિંક:*\n${upiQrUri}\n\n` : '') +
      `આભાર.`;

    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-[#F3F5F9] sm:bg-slate-900/60 sm:backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
    >
      <div className="bg-[#F3F5F9] sm:rounded-lg w-full h-full sm:h-[92vh] sm:max-w-2xl sm:shadow-2xl sm:border sm:border-slate-200 overflow-hidden flex flex-col">
        {/* Khatabook Deep Blue Top Bar */}
        <header className="bg-[#1155CC] text-white px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-11 h-11 rounded-md hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h3 className="font-bold text-[15px] leading-tight truncate">
                {loc(language, 'ખાતાવહી સ્ટેટમેન્ટ રિપોર્ટ', 'खाताबुक स्टेटमेंट रिपोर्ट', 'Party Statement Report')}
              </h3>
              <p className="text-[11px] text-blue-100 truncate">
                {displayName} · {customer.whatsappNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[38px] px-3 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">{loc(language, 'PDF / પ્રિન્ટ', 'PDF / प्रिंट', 'Download PDF')}</span>
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="min-h-[38px] px-3 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">{loc(language, 'શેર કરો', 'शेयर करें', 'Share')}</span>
            </button>
          </div>
        </header>

        {/* Period Filter Strip */}
        <div className="bg-white border-b border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
          <span className="text-xs font-semibold text-slate-500">
            {loc(language, 'સમયગાળો:', 'अवधि:', 'Duration:')}
          </span>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'ALL', label: loc(language, 'તમામ સમય', 'सभी समय', 'All Time') },
                { id: 'THIS_MONTH', label: loc(language, 'આ મહિને', 'इस महीने', 'This Month') },
                { id: 'LAST_30', label: loc(language, 'છેલ્લા 30 દિવસ', 'पिछले 30 दिन', 'Last 30 Days') },
              ] as const
            ).map(tab => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setDateFilter(tab.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  dateFilter === tab.id
                    ? 'bg-[#1155CC] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Printable Statement Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-3.5 flex-1">
          {/* Merchant & Party Header */}
          <div className="p-3.5 rounded-md border border-slate-200 bg-white flex flex-col sm:flex-row justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {loc(language, 'વેપારી પેઢી', 'व्यापारी फर्म', 'Merchant')}
              </span>
              <h4 className="font-bold text-slate-900 text-sm mt-0.5">{merchantName}</h4>
              <p className="text-slate-500">UPI: {merchantVpa}</p>
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {loc(language, 'પાર્ટી ખાતું', 'पार्टी खाता', 'Party Account')}
              </span>
              <h4 className="font-bold text-slate-900 text-sm mt-0.5">{displayName}</h4>
              <p className="text-slate-500 tabular-nums">{customer.whatsappNumber}</p>
            </div>
          </div>

          {/* 3-Column Summary */}
          <div className="bg-white rounded-md border border-slate-200 grid grid-cols-3 divide-x divide-slate-200 text-center">
            <div className="p-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                {loc(language, 'કુલ આપ્યા', 'कुल दिए', 'Total Gave')}
              </span>
              <span className="font-extrabold text-rose-600 text-base tabular-nums">
                ₹{totalGiven.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                {loc(language, 'કુલ લીધા', 'कुल लिए', 'Total Got')}
              </span>
              <span className="font-extrabold text-emerald-600 text-base tabular-nums">
                ₹{totalReceived.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                {loc(language, 'આખર બાકી', 'नेट बैलेंस', 'Net Balance')}
              </span>
              <span
                className={`font-extrabold text-base tabular-nums ${
                  closingBalance > 0
                    ? 'text-emerald-600'
                    : closingBalance < 0
                    ? 'text-rose-600'
                    : 'text-slate-700'
                }`}
              >
                ₹{Math.abs(closingBalance).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Itemized Ledger Table */}
          <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EEF2F6] text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">{loc(language, 'તારીખ', 'तारीख', 'Date')}</th>
                  <th className="py-2.5 px-3">{loc(language, 'વિગત', 'विवरण', 'Details')}</th>
                  <th className="py-2.5 px-3 text-right text-rose-600">{loc(language, 'આપ્યા', 'दिए', 'Gave')}</th>
                  <th className="py-2.5 px-3 text-right text-emerald-700">{loc(language, 'લીધા', 'लिए', 'Got')}</th>
                  <th className="py-2.5 px-3 text-right">{loc(language, 'બાકી', 'बैलेंस', 'Bal.')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ledgerRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      {loc(language, 'આ સમયગાળામાં કોઈ એન્ટ્રી નથી.', 'इस अवधि में कोई एंट्री नहीं है।', 'No entries in this period.')}
                    </td>
                  </tr>
                ) : (
                  ledgerRows.map(row => {
                    const isGive = row.transactionType === 'GIVE';
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                          {row.dueDate}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900 leading-tight">
                            {row.description || loc(language, 'ખાતાવહી વ્યવહાર', 'खाताबुक एंट्री', 'Ledger Entry')}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            #{row.transactionRef}
                            {row.status === 'paid' ? ' · Paid' : ''}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-rose-600 whitespace-nowrap tabular-nums bg-rose-50/40">
                          {isGive ? `₹${row.amountInRupees.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-emerald-600 whitespace-nowrap tabular-nums">
                          {!isGive ? `₹${row.amountInRupees.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold whitespace-nowrap tabular-nums">
                          <span
                            className={
                              row.runningBalance > 0
                                ? 'text-emerald-600'
                                : row.runningBalance < 0
                                ? 'text-rose-600'
                                : 'text-slate-600'
                            }
                          >
                            ₹{Math.abs(row.runningBalance).toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Flush Bottom Action Bar */}
        <div className="p-3 bg-white border-t border-slate-200 grid grid-cols-2 gap-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[44px] rounded-md border border-[#1155CC] text-[#1155CC] hover:bg-blue-50 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{loc(language, 'PDF ડાઉનલોડ / પ્રિન્ટ', 'PDF डाउनलोड / प्रिंट', 'Download PDF')}</span>
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="min-h-[44px] rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{loc(language, 'WhatsApp શેર કરો', 'WhatsApp शेयर करें', 'Share on WhatsApp')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
