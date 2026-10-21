import React, { useState, useMemo } from 'react';
import { CustomerEntity, DueEntity, UserAccount } from '../../../shared/types';
import { X, Printer, Share2, Calendar, FileText, ArrowUpRight, ArrowDownLeft, QrCode } from 'lucide-react';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';

interface KhatabookStatementModalProps {
  isOpen: boolean;
  customer: CustomerEntity;
  dues: DueEntity[];
  merchant?: UserAccount;
  language?: 'gu' | 'hi' | 'en';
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

  // Filter dues by date
  const filteredDues = useMemo(() => {
    const now = new Date();
    const sorted = [...dues].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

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

  // Compute totals and running balances
  const { ledgerRows, totalGiven, totalReceived, closingBalance } = useMemo(() => {
    let running = 0;
    let given = 0;
    let received = 0;

    const rows = filteredDues.map(d => {
      const isGive = d.transactionType === 'GIVE';
      if (isGive) {
        given += d.amountInRupees;
        running += d.amountInRupees;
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
    const statusText = closingBalance > 0 ? 'બાકી લેવાના' : closingBalance < 0 ? 'આપવાના' : 'ચુકતે';

    const text =
      `📄 *ખાતાવહી હિસાબ સ્ટેટમેન્ટ (Ledger Statement)*\n` +
      `🏪 *વેપારી:* ${merchantName}\n` +
      `👤 *ગ્રાહક:* ${customer.name}\n` +
      `📅 *તારીખ:* ${new Date().toLocaleDateString('gu-IN')}\n\n` +
      `📊 *કુલ વ્યવહારો:*\n` +
      `🔴 તમે આપ્યા (Debit): ₹${totalGiven.toLocaleString('en-IN')}\n` +
      `🟢 તમે લીધા (Credit): ₹${totalReceived.toLocaleString('en-IN')}\n` +
      `💰 *આખર બાકી શિલ્લક (Net Balance): ${amountStr} (${statusText})*\n\n` +
      (closingBalance > 0 ? `📲 *UPI વડે સીધી ચુકવણી લિંક:*\n${upiQrUri}\n\n` : '') +
      `વિગતવાર હિસાબ જોવા માટે આભાર.`;

    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base leading-tight">
                {language === 'gu' ? 'ખાતાવહી સ્ટેટમેન્ટ રિપોર્ટ' : 'Ledger Account Statement'}
              </h3>
              <p className="text-xs text-slate-500">
                {customer.name} • {customer.whatsappNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Print Statement"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">પ્રિન્ટ</span>
            </button>
            <button
              onClick={handleShareWhatsApp}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              title="Share on WhatsApp"
            >
              <Share2 size={14} />
              <span className="hidden sm:inline">શેર કરો</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="px-5 py-2.5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">
            {language === 'gu' ? 'સમયગાળો પસંદ કરો:' : 'Filter Period:'}
          </span>
          <div className="flex gap-1.5">
            {[
              { id: 'ALL', label: language === 'gu' ? 'તમામ સમય' : 'All Time' },
              { id: 'THIS_MONTH', label: language === 'gu' ? 'આ મહિને' : 'This Month' },
              { id: 'LAST_30', label: language === 'gu' ? 'છેલ્લા ૩૦ દિવસ' : 'Last 30 Days' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setDateFilter(tab.id as any)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  dateFilter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Printable Statement Document Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 font-sans">
          {/* Statement Header Card */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">વેપારી પેઢી (Merchant)</span>
              <h4 className="font-bold text-slate-900 text-sm mt-0.5">{merchantName}</h4>
              <p className="text-slate-500">UPI ID: {merchantVpa}</p>
              {merchant?.email && <p className="text-slate-400 font-mono">{merchant.email}</p>}
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">પાર્ટી ખાતું (Party Account)</span>
              <h4 className="font-bold text-slate-900 text-sm mt-0.5">{customer.name}</h4>
              <p className="text-slate-500">{customer.whatsappNumber}</p>
              {customer.address && <p className="text-slate-400">{customer.address}</p>}
            </div>
          </div>

          {/* Balance Summary 3-Column Card */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
              <span className="text-[10px] font-bold text-rose-600 uppercase block">કુલ આપ્યા (Total Gave)</span>
              <span className="font-black text-rose-700 text-base">₹{totalGiven.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-600 uppercase block">કુલ લીધા (Total Got)</span>
              <span className="font-black text-emerald-700 text-base">₹{totalReceived.toLocaleString('en-IN')}</span>
            </div>
            <div className={`p-3 rounded-2xl border ${
              closingBalance > 0
                ? 'bg-rose-50/60 border-rose-300'
                : closingBalance < 0
                ? 'bg-emerald-50/60 border-emerald-300'
                : 'bg-slate-50 border-slate-200'
            }`}>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">આખર શિલ્લક (Net Balance)</span>
              <span className={`font-black text-base ${
                closingBalance > 0 ? 'text-rose-600' : closingBalance < 0 ? 'text-emerald-600' : 'text-slate-700'
              }`}>
                ₹{Math.abs(closingBalance).toLocaleString('en-IN')}
              </span>
              <span className="block text-[9px] font-bold uppercase text-slate-400">
                {closingBalance > 0 ? 'લેવાના (Dr)' : closingBalance < 0 ? 'આપવાના (Cr)' : 'ચુકતે'}
              </span>
            </div>
          </div>

          {/* Itemized Ledger Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">તારીખ (Date)</th>
                  <th className="py-2.5 px-3">વિગત (Details)</th>
                  <th className="py-2.5 px-3 text-right text-rose-600">આપ્યા (Gave)</th>
                  <th className="py-2.5 px-3 text-right text-emerald-600">લીધા (Got)</th>
                  <th className="py-2.5 px-3 text-right">શિલ્લક (Balance)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      પસંદ કરેલા સમયગાળામાં કોઈ વ્યવહાર નોંધાયો નથી.
                    </td>
                  </tr>
                ) : (
                  ledgerRows.map(row => {
                    const isGive = row.transactionType === 'GIVE';
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                          {row.dueDate}
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900 leading-tight">
                            {row.description || 'ખાતાવહી વ્યવહાર'}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Ref: {row.transactionRef}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-rose-600 whitespace-nowrap">
                          {isGive ? `₹${row.amountInRupees.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-emerald-600 whitespace-nowrap">
                          {!isGive ? `₹${row.amountInRupees.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold whitespace-nowrap">
                          <span className={row.runningBalance > 0 ? 'text-rose-600' : row.runningBalance < 0 ? 'text-emerald-600' : 'text-slate-600'}>
                            ₹{Math.abs(row.runningBalance).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[9px] text-slate-400 ml-1">
                            {row.runningBalance > 0 ? 'Dr' : row.runningBalance < 0 ? 'Cr' : ''}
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

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>ઉઘરાણી (Ugharani ERP) • Khatabook Digital Statement</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold transition-colors"
          >
            બંધ કરો (Close)
          </button>
        </div>
      </div>
    </div>
  );
};
