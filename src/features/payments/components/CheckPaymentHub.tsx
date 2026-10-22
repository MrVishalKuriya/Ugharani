import React, { useState } from 'react';
import { usePayments } from '../hooks/usePayments';
import { PaymentTab, UtrLookupResult } from '../types';
import { CustomerEntity } from '../../../shared/types';
import { buildUpiUri, validateAndParseUpiString } from '../../../shared/utils/npciUpiValidator';
import { 
  ShieldCheck, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  RefreshCw, 
  QrCode, 
  Terminal, 
  Building2, 
  IndianRupee, 
  ExternalLink,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';

interface CheckPaymentHubProps {
  userId: string;
  customers: CustomerEntity[];
  onOpenScanner: () => void;
  language: AppLanguage;
}

export const CheckPaymentHub: React.FC<CheckPaymentHubProps> = ({
  userId,
  customers,
  onOpenScanner,
  language,
}) => {
  const { payments, lookupUtr, deletePayment } = usePayments(userId);
  const [activeTab, setActiveTab] = useState<PaymentTab>('history');

  // UTR lookup state
  const [searchUtr, setSearchUtr] = useState('');
  const [lookupResult, setLookupResult] = useState<UtrLookupResult | null>(null);

  // QR Lab state
  const [testVpa, setTestVpa] = useState('shreeganesh@okaxis');
  const [testName, setTestName] = useState('Shree Ganesh Textiles Surat');
  const [testAmount, setTestAmount] = useState('2500');
  const [testNote, setTestNote] = useState('Order #9021 Payment');
  const [copiedPayload, setCopiedPayload] = useState(false);

  const handleUtrSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchUtr.trim()) return;
    const result = lookupUtr(searchUtr);
    setLookupResult(result);
  };

  const sampleFailedTxns = [
    {
      id: 'fail_01',
      party: loc(language, 'રાજેશ્વરી ફેબ્રિક્સ (Rajeshwari Fabrics)', 'राजेश्वरी फैब्रिक्स (Rajeshwari Fabrics)', 'Rajeshwari Fabrics'),
      phone: '+919825123456',
      amount: 18500,
      utr: '601928374619',
      failureReason: loc(language, 'NPCI બેંક સ્વિચ ટાઈમઆઉટ (U19 Failure)', 'NPCI बैंक स्विच टाइमआउट (U19 Failure)', 'NPCI Bank Switch Timeout (U19 Failure)'),
      time: loc(language, '15 મિનિટ પહેલાં', '15 मिनट पहले', '15 mins ago'),
    },
    {
      id: 'fail_02',
      party: loc(language, 'અમિત શાહ (Amit Shah)', 'अमित शाह (Amit Shah)', 'Amit Shah'),
      phone: '+919998877665',
      amount: 4200,
      utr: '609182736451',
      failureReason: loc(language, 'ડેબિટ બેંક દ્વારા રિવર્સ થયું (R01)', 'डेबिट बैंक द्वारा रिवर्र्स किया गया (R01)', 'Debit Reversed by Payer Bank (R01)'),
      time: loc(language, '2 કલાક પહેલાં', '2 घंटे पहले', '2 hours ago'),
    },
  ];

  // Generated URI for lab
  const generatedLabUri = buildUpiUri({
    payeeVpa: testVpa,
    payeeName: testName,
    amount: parseFloat(testAmount) || 0,
    transactionNote: testNote,
    transactionRef: 'LAB' + Date.now().toString().slice(-6),
  });

  const labValidation = validateAndParseUpiString(generatedLabUri);

  const handleCopyLabUri = () => {
    navigator.clipboard.writeText(generatedLabUri);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner: Verification Status */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-blue-100 backdrop-blur-sm mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>NPCI Real-Time Settlement Hub</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              {loc(language, 'ચુકવણી ચકાસણી કેન્દ્ર', 'भुगतान सत्यापन केंद्र', 'Payment Verification Hub')}
            </h2>
            <p className="text-xs text-blue-100/90 max-w-lg mt-1">
              {loc(
                language,
                'બેંક UTR ઓડિટ, વિલંબિત ચુકવણી ટ્રેકિંગ, અને NPCI પ્રમાણિત QR કોડ પરીક્ષણ',
                'बैंक UTR ऑडिट, लंबित भुगतान ट्रैकिंग, एवं NPCI प्रमाणित QR परीक्षण',
                '12-digit UTR audit, live settlement reconciliation, and tamper-proof UPI tools'
              )}
            </p>
          </div>

          <button
            onClick={onOpenScanner}
            className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-blue-700 font-bold text-sm shadow-md hover:bg-blue-50 transition-all hover:scale-105 active:scale-95"
          >
            <QrCode className="w-5 h-5 text-blue-600" />
            <span>{loc(language, 'UPI QR સ્કેન કરો', 'UPI QR स्कैन करें', 'Scan Payment QR')}</span>
          </button>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-8 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{loc(language, 'ચુકવણી રસીદો', 'भुगतान रसीदें', 'Verified Receipts')} ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('utr_lookup')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'utr_lookup'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>{loc(language, 'UTR તપાસ', 'UTR जांच', 'UTR Lookup')}</span>
        </button>

        <button
          onClick={() => setActiveTab('failed_txns')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'failed_txns'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-rose-500" />
          <span>{loc(language, 'નિષ્ફળ વ્યવહારો', 'विफल लेन-देन', 'Failed Txns')} ({sampleFailedTxns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('qr_lab')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'qr_lab'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>{loc(language, 'UPI લેબ & ટેસ્ટર', 'UPI लैब एवं टेस्टर', 'UPI QR Lab')}</span>
        </button>
      </div>

      {/* Tab 1: Payment History / Receipts */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {payments.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">
                {loc(language, 'કોઈ ચુકવણી રસીદ ઉપલબ્ધ નથી', 'कोई भुगतान रसीद उपलब्ध नहीं है', 'No payment receipts found')}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {loc(language, 'જ્યારે ગ્રાહક ચુકવણી કરશે ત્યારે રસીદો અહીં દેખાશે.', 'जब ग्राहक भुगतान करेंगे तब रसीदें यहाँ दिखाई देंगी।', 'Receipts will appear here as payments are recorded.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {payments.map(p => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {p.verificationStatus}
                      </span>
                      <span className="text-xs text-slate-400">{p.date}</span>
                    </div>

                    <h4 className="font-semibold text-slate-900 text-base">{formatPartyName(p.customerName, language)}</h4>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{p.customerPhone}</p>
                    <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {p.notes || 'UPI Payment'}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">12-Digit Bank UTR</span>
                      <span className="text-xs font-mono font-bold text-slate-700">{p.bankReferenceNumber}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">{loc(language, 'જમા થયેલ રકમ', 'जमा राशि', 'Amount Received')}</span>
                        <span className="text-lg font-bold text-emerald-700">₹{p.amountRupees.toLocaleString('en-IN')}</span>
                      </div>
                      <button
                        onClick={() => deletePayment(p.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete voucher"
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
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {loc(language, '૧૨-આંકડાનો બેંક UTR / સંદર્ભ નંબર ઓડિટ', '12-अंकीय बैंक UTR / संदर्भ नंबर ऑडिट', '12-Digit Bank UTR Audit')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'ગ્રાહકના પેમેન્ટ સ્ક્રીનશોટ પરથી UTR નંબર દાખલ કરીને ચુકવણીની સ્થિતિ ચકાસો.',
                'ग्राहक के भुगतान स्क्रीनशॉट से UTR नंबर दर्ज करके भुगतान की स्थिति जांचें।',
                'Verify settlement status against bank switch and local ledger.'
              )}
            </p>
          </div>

          <form onSubmit={handleUtrSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                maxLength={16}
                placeholder={loc(language, 'દા.ત. 612345678901 (12 આંકડા)', 'उदा. 612345678901 (12 अंक)', 'e.g. 612345678901 (12 digits)')}
                value={searchUtr}
                onChange={e => setSearchUtr(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
            >
              {loc(language, 'ચકાસો', 'जांचें', 'Verify')}
            </button>
          </form>

          {lookupResult && (
            <div className="mt-4 p-4 rounded-2xl border border-slate-200 bg-slate-50 animate-fadeIn">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  NPCI Switch Audit Result
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                    lookupResult.bankStatus === 'SUCCESS_SETTLED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : lookupResult.bankStatus === 'PENDING_CLEARANCE'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {lookupResult.bankStatus}
                </span>
              </div>

              {lookupResult.payment ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'ગ્રાહક:', 'पार्टी:', 'Party:')}</span>
                    <span className="font-semibold text-slate-900">{formatPartyName(lookupResult.payment.customerName, language)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'રકમ:', 'राशि:', 'Amount:')}</span>
                    <span className="font-bold text-emerald-700 text-sm">
                      ₹{lookupResult.payment.amountRupees.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-500">{loc(language, 'તારીખ:', 'तारीख:', 'Date:')}</span>
                    <span className="font-medium text-slate-700">{lookupResult.payment.date}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">{loc(language, 'ચુકવણી ખાતું:', 'खाता:', 'Settlement Account:')}</span>
                    <span className="font-medium text-slate-700">{lookupResult.settlementAccount}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-800 mb-1">
                    {lookupResult.bankStatus === 'PENDING_CLEARANCE'
                      ? loc(language, 'સાચો UTR ફોર્મેટ મળ્યો. NPCI ક્લિયરિંગ સ્ટેટસમાં છે.', 'मान्य UTR प्रारूप। NPCI क्लीयरिंग स्थिति में है।', 'Valid UTR format. In clearing cycle with NPCI switch.')
                      : loc(language, 'આ UTR ખાતાવહીમાં મળ્યો નથી.', 'यह UTR बहीखाते में नहीं मिला।', 'This UTR was not found in your ledger records.')}
                  </p>
                  <p className="text-slate-500">
                    {lookupResult.settlementAccount || loc(language, 'કૃપા કરીને ગ્રાહક પાસેથી સાચો ટ્રાન્ઝેક્શન સ્ક્રીનશોટ મેળવો.', 'कृपया ग्राहक से सही लेन-देन स्क्रीनशॉट प्राप्त करें।', 'Please obtain screenshot from customer to verify.')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Failed Transactions */}
      {activeTab === 'failed_txns' && (
        <div className="space-y-3">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              {loc(
                language,
                'બેંક સર્વર ટાઈમઆઉટ અથવા બાઉન્સ થયેલ ચુકવણીઓ અહીં દેખાય છે.',
                'बैंक सर्वर टाइमआउट या बाउंस हुए भुगतान यहाँ दिखाई देते हैं।',
                'Transactions reported as failed during banking switch timeouts.'
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sampleFailedTxns.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-rose-200 p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      Failed / Reversed
                    </span>
                    <span className="text-[11px] text-slate-400">{item.time}</span>
                  </div>

                  <h4 className="font-semibold text-slate-900 text-sm">{item.party}</h4>
                  <p className="text-xs text-slate-500 font-mono">{item.phone}</p>
                  <div className="mt-2 text-xs text-rose-700 bg-rose-50/70 p-2 rounded-lg border border-rose-100 font-medium">
                    {item.failureReason}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-mono">UTR: {item.utr}</span>
                    <span className="text-base font-bold text-rose-700">₹{item.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <button
                    onClick={() => {
                      // non-blocking feedback
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{loc(language, 'ફરી ચકાસો', 'पुनः जांचें', 'Re-check')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: QR Lab & Tamper Tester */}
      {activeTab === 'qr_lab' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {loc(language, 'NPCI UPI QR જનરેટર & ટેમ્પર પરીક્ષણ', 'NPCI UPI QR जनरेटर एवं सुरक्षा परीक्षण', 'NPCI UPI QR Lab & Security Tester')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(
                language,
                'ડાયનેમિક NPCI સુસંગત UPI પેલોડ બનાવો અને પેલોડ સુરક્ષા તપાસો.',
                'मानक NPCI अनुकूल UPI पेलोड बनाएं और सुरक्षा जांचें।',
                'Construct and validate standard UPI dynamic QR codes.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Payee VPA (UPI ID)</label>
              <input
                type="text"
                value={testVpa}
                onChange={e => setTestVpa(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {loc(language, 'પેઢી / વેપારી નામ', 'फर्म / व्यापारी नाम', 'Payee Business Name')}
              </label>
              <input
                type="text"
                value={testName}
                onChange={e => setTestName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {loc(language, 'રકમ (₹)', 'राशि (₹)', 'Amount (₹)')}
              </label>
              <input
                type="number"
                value={testAmount}
                onChange={e => setTestAmount(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {loc(language, 'વ્યવહાર નોંધ', 'लेन-देन विवरण', 'Transaction Note')}
              </label>
              <input
                type="text"
                value={testNote}
                onChange={e => setTestNote(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Generated URI Display */}
          <div className="p-3.5 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
              <span className="text-slate-400">Generated NPCI URI:</span>
              <button
                onClick={handleCopyLabUri}
                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300"
              >
                {copiedPayload ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedPayload ? loc(language, 'કોપી થયું', 'कॉपी किया', 'Copied') : loc(language, 'કોપી', 'कॉपी', 'Copy')}</span>
              </button>
            </div>
            <p className="break-all text-emerald-400 font-mono select-all">{generatedLabUri}</p>
          </div>
        </div>
      )}
    </div>
  );
};
