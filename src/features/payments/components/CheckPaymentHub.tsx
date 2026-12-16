import React, { useState, useMemo } from 'react';
import { usePayments } from '../hooks/usePayments';
import { PaymentTab, UtrLookupResult } from '../types';
import { CustomerEntity } from '../../../shared/types';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';
import {
  ShieldCheck,
  Search,
  AlertCircle,
  CheckCircle2,
  QrCode,
  Terminal,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';
import { AnimatedTabs, TabItem } from '../../../shared/components/AnimatedTabs';

interface CheckPaymentHubProps {
  userId: string;
  customers: CustomerEntity[];
  onOpenScanner: () => void;
  language: AppLanguage;
}

export const CheckPaymentHub: React.FC<CheckPaymentHubProps> = ({
  userId,
  onOpenScanner,
  language,
}) => {
  const { payments, lookupUtr, deletePayment } = usePayments(userId);
  const [activeTab, setActiveTab] = useState<PaymentTab>('history');

  // UTR lookup state
  const [searchUtr, setSearchUtr] = useState('');
  const [lookupResult, setLookupResult] = useState<UtrLookupResult | null>(null);

  // QR Lab state
  const [testVpa, setTestVpa] = useState('merchant@okaxis');
  const [testName, setTestName] = useState('My Business Shop');
  const [testAmount, setTestAmount] = useState('1000');
  const [testNote, setTestNote] = useState('Khata Settlement');
  const [copiedPayload, setCopiedPayload] = useState(false);

  const failedPayments = useMemo(
    () => payments.filter(p => p.verificationStatus === 'FAILED_BOUNCED'),
    [payments]
  );

  const handleUtrSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchUtr.trim()) return;
    const result = lookupUtr(searchUtr);
    setLookupResult(result);
  };

  const generatedLabUri = buildUpiUri({
    payeeVpa: testVpa,
    payeeName: testName,
    amount: parseFloat(testAmount) || 0,
    transactionNote: testNote,
    transactionRef: 'LAB' + Date.now().toString().slice(-6),
  });

  const handleCopyLabUri = () => {
    navigator.clipboard.writeText(generatedLabUri);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const tabsList: TabItem<PaymentTab>[] = [
    {
      id: 'history',
      label: loc(language, 'ચુકવણી રસીદો', 'भुगतान रसीदें', 'Verified Receipts'),
      icon: CheckCircle2,
      badge: payments.length,
    },
    {
      id: 'utr_lookup',
      label: loc(language, 'UTR તપાસ', 'UTR जांच', 'UTR Lookup'),
      icon: Search,
    },
    {
      id: 'failed_txns',
      label: loc(language, 'નિષ્ફળ વ્યવહારો', 'विफल लेन-देन', 'Failed Txns'),
      icon: AlertCircle,
      badge: failedPayments.length,
    },
    {
      id: 'qr_lab',
      label: loc(language, 'UPI QR લેબ', 'UPI QR लैब', 'UPI QR Lab'),
      icon: Terminal,
    },
  ];

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Khatabook Deep Blue Verification Banner */}
      <div className="bg-[#1155CC] rounded-lg p-4 sm:p-5 text-white shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-100 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>NPCI UPI Verification & UTR Audit</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {loc(language, 'ચુકવણી ચકાસણી કેન્દ્ર', 'भुगतान सत्यापन केंद्र', 'Payment Verification Hub')}
            </h2>
            <p className="text-xs text-blue-100/90 mt-1 leading-relaxed max-w-lg">
              {loc(
                language,
                '૧૨-આંકડાનો બેંક UTR ઓડિટ, ચુકવણી રસીદો અને NPCI QR સ્કેન ચકાસણી',
                '12-अंकीय बैंक UTR ऑडिट, भुगतान रसीदें और NPCI QR स्कैन सत्यापन',
                '12-digit UTR audit, verified settlement receipts, and UPI QR validation'
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenScanner}
            className="min-h-[44px] self-start sm:self-auto inline-flex items-center justify-center gap-2 px-4 rounded-md bg-white text-[#1155CC] hover:bg-blue-50 font-extrabold text-xs sm:text-sm shadow-xs whitespace-nowrap transition-colors shrink-0"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span>{loc(language, 'UPI QR સ્કેન કરો', 'UPI QR स्कैन करें', 'Scan Payment QR')}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="w-full overflow-x-auto pb-1 scrollbar-none">
        <AnimatedTabs<PaymentTab>
          tabs={tabsList}
          activeTab={activeTab}
          onChange={tabId => setActiveTab(tabId)}
        />
      </div>

      {/* Tab 1: Verified Payment Receipts */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {payments.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-10 text-center shadow-2xs">
              <CheckCircle2 className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-800">
                {loc(language, 'કોઈ ચુકવણી રસીદ ઉપલબ્ધ નથી', 'कोई भुगतान रसीद उपलब्ध नहीं है', 'No payment receipts yet')}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                {loc(language, 'જ્યારે તમે કોઈ ઉઘરાણી ચુકતે કરશો અથવા QR સ્કેન કરશો ત્યારે રસીદો અહીં દેખાશે.', 'जब आप कोई बकाया चुकता करेंगे या QR स्कैन करेंगे तो रसीदें यहाँ दिखाई देंगी।', 'Receipts appear here whenever you settle a Khata balance or verify a UPI QR.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {payments.map(p => (
                <div
                  key={p.id}
                  className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{p.verificationStatus}</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">{p.date}</span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {formatPartyName(p.customerName, language)}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {p.customerPhone}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-md border border-slate-200/80">
                      {p.notes || 'UPI Payment'}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] text-slate-400 block font-mono uppercase">12-Digit UTR</span>
                      <span className="text-xs font-mono font-bold text-slate-800 truncate block">
                        {p.bankReferenceNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">
                          {loc(language, 'જમા રકમ', 'जमा राशि', 'Received')}
                        </span>
                        <div className="text-base font-extrabold text-[#15803D] tabular-nums">
                          <CountUp value={p.amountRupees} prefix="₹" />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deletePayment(p.id)}
                        className="w-9 h-9 rounded-md text-slate-400 hover:text-[#D92D20] hover:bg-rose-50 flex items-center justify-center transition-colors"
                        title="Delete voucher"
                        aria-label="Delete voucher"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: UTR Lookup */}
      {activeTab === 'utr_lookup' && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {loc(language, '૧૨-આંકડાનો બેંક UTR નંબર ઓડિટ', '12-अंकीय बैंक UTR नंबर ऑडिट', '12-Digit Bank UTR Lookup')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'ગ્રાહકના પેમેન્ટ સ્ક્રીનશોટ પરથી UTR નંબર દાખલ કરીને ચુકવણી ચકાસો.',
                'ग्राहक के भुगतान स्क्रीनशॉट से UTR नंबर दर्ज करके भुगतान की स्थिति जांचें।',
                'Check any 12-digit UTR against your recorded ledger payment receipts.'
              )}
            </p>
          </div>

          <form onSubmit={handleUtrSearch} className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                maxLength={16}
                placeholder={loc(language, 'દા.ત. 612345678901 (12 આંકડા)', 'उदा. 612345678901 (12 अंक)', 'e.g. 612345678901 (12 digits)')}
                value={searchUtr}
                onChange={e => setSearchUtr(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-md font-mono text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-4 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs sm:text-sm font-bold whitespace-nowrap transition-colors shrink-0"
            >
              {loc(language, 'ચકાસો', 'जांचें', 'Verify')}
            </button>
          </form>

          {lookupResult && (
            <div className="p-4 rounded-md border border-slate-200 bg-slate-50 animate-fadeIn">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  UTR Audit Result
                </span>
                <span
                  className={`text-xs font-extrabold ${
                    lookupResult.bankStatus === 'SUCCESS_SETTLED'
                      ? 'text-[#15803D]'
                      : lookupResult.bankStatus === 'PENDING_CLEARANCE'
                      ? 'text-amber-700'
                      : 'text-[#D92D20]'
                  }`}
                >
                  {lookupResult.bankStatus}
                </span>
              </div>

              {lookupResult.payment ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'ગ્રાહક:', 'पार्टी:', 'Party:')}</span>
                    <span className="font-bold text-slate-900">{formatPartyName(lookupResult.payment.customerName, language)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'રકમ:', 'राशि:', 'Amount:')}</span>
                    <span className="font-extrabold text-[#15803D] tabular-nums">
                      ₹{lookupResult.payment.amountRupees.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'તારીખ:', 'तारीख:', 'Date:')}</span>
                    <span className="font-medium text-slate-700 tabular-nums">{lookupResult.payment.date}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">{loc(language, 'સ્થિતિ:', 'स्थिति:', 'Status:')}</span>
                    <span className="font-medium text-slate-700">{lookupResult.settlementAccount}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-600">
                  <p className="font-bold text-slate-800 mb-1">
                    {lookupResult.bankStatus === 'PENDING_CLEARANCE'
                      ? loc(language, 'સાચો ૧૨-આંકડાનો UTR ફોર્મેટ છે, પરંતુ હજુ ખાતાવહીમાં નોંધાયેલ નથી.', 'मान्य 12-अंकीय UTR प्रारूप, लेकिन अभी बहीखाते में दर्ज नहीं है।', 'Valid 12-digit UTR format, not yet matched in your saved receipts.')
                      : loc(language, 'આ UTR ખાતાવહીમાં મળ્યો નથી.', 'यह UTR बहीखाते में नहीं मिला।', 'This UTR was not found in your ledger records.')}
                  </p>
                  <p className="text-slate-500">
                    {lookupResult.settlementAccount || loc(language, 'કૃપા કરીને ગ્રાહક પાસેથી સાચો ટ્રાન્ઝેક્શન સ્ક્રીનશોટ મેળવો.', 'कृपया ग्राहक से सही लेन-देन स्क्रीनशॉट प्राप्त करें।', 'Verify payment screenshot from customer before marking settled.')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Failed / Bounced Transactions (Real Ledger Data Only) */}
      {activeTab === 'failed_txns' && (
        <div className="space-y-3">
          {failedPayments.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-10 text-center shadow-2xs">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-800">
                {loc(language, 'કોઈ નિષ્ફળ કે બાઉન્સ ચુકવણી નથી', 'कोई विफल या बाउंस भुगतान नहीं है', 'No failed or bounced transactions')}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                {loc(language, 'તમારા બધા નોંધાયેલા UPI વ્યવહારો સુરક્ષિત અને ક્લીયર છે.', 'आपके सभी दर्ज भुगतान सुरक्षित और क्लियर हैं।', 'All recorded payment vouchers are currently clean and reconciled.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {failedPayments.map(item => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg border border-rose-200 p-4 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D92D20]">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Failed / Bounced</span>
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">{item.date}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {formatPartyName(item.customerName, language)}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">{item.customerPhone}</p>
                    <p className="mt-2 text-xs text-rose-700 bg-rose-50 p-2 rounded-md border border-rose-200">
                      {item.notes || 'Payment failed / reversed'}
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">UTR: {item.bankReferenceNumber}</span>
                      <span className="text-base font-extrabold text-[#D92D20] tabular-nums">
                        ₹{item.amountRupees.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePayment(item.id)}
                      className="w-9 h-9 rounded-md text-slate-400 hover:text-[#D92D20] hover:bg-rose-50 flex items-center justify-center"
                      aria-label="Delete failed record"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: QR Lab & Tamper Tester */}
      {activeTab === 'qr_lab' && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {loc(language, 'NPCI UPI QR પેલોડ જનરેટર', 'NPCI UPI QR पेलोड जनरेटर', 'NPCI UPI QR Payload Generator')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'માનક NPCI સુસંગત UPI ચુકવણી લિંક બનાવો અને કોપી કરો.',
                'मानक NPCI अनुकूल UPI भुगतान लिंक बनाएं और कॉपी करें।',
                'Build and copy a standard NPCI-compliant UPI payment URI.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payee VPA (UPI ID)</label>
              <input
                type="text"
                value={testVpa}
                onChange={e => setTestVpa(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'પેઢી / વેપારી નામ', 'फर्म / व्यापारी नाम', 'Payee Business Name')}
              </label>
              <input
                type="text"
                value={testName}
                onChange={e => setTestName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'રકમ (₹)', 'राशि (₹)', 'Amount (₹)')}
              </label>
              <input
                type="number"
                value={testAmount}
                onChange={e => setTestAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs font-bold tabular-nums text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'વ્યવહાર નોંધ', 'लेन-देन विवरण', 'Transaction Note')}
              </label>
              <input
                type="text"
                value={testNote}
                onChange={e => setTestNote(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
          </div>

          <div className="p-3.5 bg-slate-900 text-slate-100 rounded-md font-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
              <span className="text-slate-400">Generated NPCI URI</span>
              <button
                type="button"
                onClick={handleCopyLabUri}
                className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-blue-300 transition-colors"
              >
                {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPayload ? loc(language, 'કોપી થયું', 'कॉपी किया', 'Copied') : loc(language, 'કોપી', 'कॉपी', 'Copy')}</span>
              </button>
            </div>
            <p className="break-all text-emerald-400 font-mono select-all leading-relaxed">{generatedLabUri}</p>
          </div>
        </div>
      )}
    </div>
  );
};
