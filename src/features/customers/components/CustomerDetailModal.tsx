import React, { useState } from 'react';
import { CustomerEntity, DueEntity, UserAccount } from '../../../shared/types';
import { buildUpiUri } from '../../../shared/utils/npciUpiValidator';
import { 
  X, 
  Phone, 
  MessageCircle, 
  Plus, 
  Calendar, 
  ArrowDownRight, 
  ArrowUpRight, 
  Send, 
  Copy, 
  Check, 
  QrCode, 
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface CustomerDetailModalProps {
  customer: CustomerEntity;
  dues: DueEntity[];
  balance: number;
  merchant?: UserAccount;
  language?: 'gu' | 'hi' | 'en';
  onClose: () => void;
  onAddDue: (type: 'GIVE' | 'GET') => void;
  onOpenQr: (due: DueEntity) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  dues,
  balance,
  merchant,
  language = 'gu',
  onClose,
  onAddDue,
  onOpenQr,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'GIVE' | 'GET'>('ALL');
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const cleanPhone = customer.whatsappNumber.replace(/[^0-9]/g, '');
  const merchantName = merchant?.businessName || merchant?.displayName || 'વેપારી ખાતાવહી';
  const merchantVpa = merchant?.upiVpa || merchant?.upiId || 'merchant@okaxis';

  const constructWhatsAppMessage = (amount: number, dueRef?: string, dueDesc?: string) => {
    const amountStr = `₹${amount.toLocaleString('en-IN')}`;
    const upiLink = buildUpiUri({
      payeeVpa: merchantVpa,
      payeeName: merchantName,
      amount: amount > 0 ? amount : undefined,
      transactionNote: dueDesc || `Due Payment for ${customer.name}`,
      transactionRef: dueRef || `REM${Date.now().toString().slice(-6)}`,
    });

    if (language === 'hi') {
      return (
        `नमस्ते *${customer.name}* जी 🙏,\n\n` +
        `*उगाही (Ugharani) बहीखाता भुगतान स्मरण:*\n` +
        `*${merchantName}* के यहाँ आपका बकाया हिसाब:\n` +
        `💰 *कुल बकाया राशि: ${amountStr}*\n` +
        (dueDesc ? `📝 *विवरण:* ${dueDesc}\n` : '') +
        `\n📲 *UPI द्वारा तुरंत भुगतान करने के लिए यहाँ क्लिक करें:*\n${upiLink}\n\n` +
        `📌 *व्यापारी UPI ID:* \`${merchantVpa}\`\n` +
        `(Google Pay, PhonePe, Paytm, BHIM द्वारा मान्य)\n\n` +
        `भुगतान पूरा करने के बाद कृपया स्क्रीनशॉट साझा करें। धन्यवाद! 💐`
      );
    }

    if (language === 'en') {
      return (
        `Hello *${customer.name}*,\n\n` +
        `*Payment Reminder from Ugharani Digital Ledger:*\n` +
        `Your outstanding balance with *${merchantName}* is:\n` +
        `💰 *Total Amount Due: ${amountStr}*\n` +
        (dueDesc ? `📝 *Note:* ${dueDesc}\n` : '') +
        `\n📲 *Click to pay directly via UPI:*\n${upiLink}\n\n` +
        `📌 *Merchant UPI ID:* \`${merchantVpa}\`\n` +
        `(Google Pay, PhonePe, Paytm, BHIM UPI)\n\n` +
        `Please share the payment reference or screenshot once completed. Thank you!`
      );
    }

    // Default Gujarati
    return (
      `નમસ્તે *${customer.name}* જી 🙏,\n\n` +
      `*ઉઘરાણી (Ugharani) ડિજિટલ ખાતાવહી પેમેન્ટ રીમાઇન્ડર:*\n` +
      `*${merchantName}* ખાતે આપનો બાકી વ્યવહાર હિસાબ:\n` +
      `💰 *કુલ બાકી રકમ: ${amountStr}*\n` +
      (dueDesc ? `📝 *વિગત:* ${dueDesc}\n` : '') +
      `\n📲 *UPI દ્વારા તુરંત ચુકવણી કરવા માટે નીચેની લિંક પર ક્લિક કરો:*\n${upiLink}\n\n` +
      `📌 *વેપારી UPI ID:* \`${merchantVpa}\`\n` +
      `(Google Pay, PhonePe, Paytm, BHIM વડે માન્ય)\n\n` +
      `ચુકવણી પૂર્ણ થયા પછી સ્ક્રીનશોટ અથવા UTR નંબર મોકલી આપવા વિનંતી. આભાર! 💐`
    );
  };

  const handleSendWhatsAppReminder = (amount: number, dueRef?: string, dueDesc?: string) => {
    const message = constructWhatsAppMessage(amount, dueRef, dueDesc);
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleCopyMessage = (amount: number) => {
    const message = constructWhatsAppMessage(amount);
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredDues = dues.filter(d => {
    if (filter === 'GIVE') return d.transactionType === 'GIVE';
    if (filter === 'GET') return d.transactionType === 'GET';
    return true;
  });

  const previewMessage = constructWhatsAppMessage(balance > 0 ? balance : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Top Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div>
            <h3 className="font-bold text-slate-900 text-lg leading-tight">{customer.name}</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{customer.whatsappNumber}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => window.open(`tel:${customer.whatsappNumber}`, '_self')}
              className="p-2 rounded-full hover:bg-blue-50 text-blue-600 transition-colors"
              title="Call customer"
            >
              <Phone size={18} />
            </button>
            <button
              onClick={() => handleSendWhatsAppReminder(balance > 0 ? balance : 0)}
              className="p-2 rounded-full hover:bg-emerald-50 text-emerald-600 transition-colors"
              title="Send WhatsApp Message"
            >
              <MessageCircle size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Balance Card Banner */}
        <div className="p-5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block mb-0.5">
              {language === 'gu' ? 'ચોખ્ખો બાકી હિસાબ (Net Balance)' : language === 'hi' ? 'कुल बकाया हिसाब' : 'Net Outstanding Balance'}
            </span>
            <div className="text-2xl font-black">
              {balance > 0 ? (
                <span className="text-rose-600">
                  ₹{balance.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-bold text-rose-500">
                    ({language === 'gu' ? 'તમારે લેવાના' : language === 'hi' ? 'लेना है' : 'You Will Get'})
                  </span>
                </span>
              ) : balance < 0 ? (
                <span className="text-emerald-600">
                  ₹{Math.abs(balance).toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-bold text-emerald-500">
                    ({language === 'gu' ? 'તમારે આપવાના' : language === 'hi' ? 'देना है' : 'You Will Give'})
                  </span>
                </span>
              ) : (
                <span className="text-emerald-600">
                  ₹0 <span className="text-xs font-bold text-slate-400">({language === 'gu' ? 'હિસાબ ચુકતે' : 'Settled'})</span>
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onAddDue('GIVE')}
              className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
            >
              <Plus size={14} />
              <span>{language === 'gu' ? 'લેવાના (+)' : 'Will Get (+)'}</span>
            </button>
            <button
              onClick={() => onAddDue('GET')}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
            >
              <Plus size={14} />
              <span>{language === 'gu' ? 'આપવાના (-)' : 'Will Give (-)'}</span>
            </button>
          </div>
        </div>

        {/* Automated WhatsApp Reminder Action Banner (Prominent CTA) */}
        {balance > 0 && (
          <div className="mx-5 my-3 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200/90 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
                  <MessageCircle size={20} className="fill-white/20" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                      {language === 'gu' ? 'ઓટોમેટેડ વોટ્સએપ રીમાઇન્ડર' : language === 'hi' ? 'ऑटोमेटेड व्हाट्सएप स्मरण' : 'Automated WhatsApp Reminder'}
                    </h4>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-200/70 text-emerald-800">
                      UPI QR Link
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    {language === 'gu'
                      ? `₹${balance.toLocaleString('en-IN')} બાકી રકમ અને વેપારી UPI QR લિંક સાથે`
                      : `Pre-filled balance ₹${balance.toLocaleString('en-IN')} with instant UPI pay link`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => handleSendWhatsAppReminder(balance)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
                >
                  <Send size={14} />
                  <span>{language === 'gu' ? 'રીમાઇન્ડર મોકલો' : language === 'hi' ? 'स्मरण भेजें' : 'Send Reminder'}</span>
                </button>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-3 py-2.5 rounded-xl border border-emerald-300 text-emerald-800 hover:bg-emerald-100/60 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Toggle Message Preview"
                >
                  <span>{showPreview ? (language === 'gu' ? 'સંતાડો' : 'Hide') : (language === 'gu' ? 'મેસેજ જુઓ' : 'Preview')}</span>
                  {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>

            {/* Expandable Preview Drawer */}
            {showPreview && (
              <div className="mt-3 pt-3 border-t border-emerald-200/80 animate-fadeIn">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider">
                    {language === 'gu' ? 'વોટ્સએપ મેસેજ પૂર્વાવલોકન (Message Preview):' : 'Pre-filled WhatsApp Message:'}
                  </span>
                  <button
                    onClick={() => handleCopyMessage(balance)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 px-2 py-0.5 rounded bg-white border border-emerald-300"
                  >
                    {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    <span>{copied ? 'કોપી થયું' : 'ટેક્સ્ટ કોપી કરો'}</span>
                  </button>
                </div>
                <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs text-slate-700 font-sans whitespace-pre-wrap leading-relaxed shadow-inner max-h-40 overflow-y-auto">
                  {previewMessage}
                </div>
                <div className="mt-2 text-[10px] text-emerald-700 flex items-center gap-1">
                  <Sparkles size={12} />
                  <span>ગ્રાહક આ મેસેજમાં આપેલી લિંક પર ક્લિક કરીને સીધા Google Pay, PhonePe અથવા BHIM થી ચુકવણી કરી શકે છે.</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filter Pills */}
        <div className="px-5 pt-3 pb-1 flex gap-2 border-b border-slate-100">
          {(['ALL', 'GIVE', 'GET'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'ALL'
                ? (language === 'gu' ? 'તમામ વ્યવહાર' : 'All Dues')
                : tab === 'GIVE'
                ? (language === 'gu' ? 'લેવાના (GIVE)' : 'Will Get')
                : (language === 'gu' ? 'ચુકવણી (GET)' : 'Will Give')}
            </button>
          ))}
        </div>

        {/* Transactions List */}
        <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
          {filteredDues.length === 0 ? (
            <p className="text-center text-sm text-slate-400 py-8">
              {language === 'gu' ? 'કોઈ વ્યવહાર એન્ટ્રી મળી નથી.' : 'No due transactions recorded.'}
            </p>
          ) : (
            filteredDues.map(due => {
              const isGive = due.transactionType === 'GIVE';
              const isPaid = due.status === 'paid';
              return (
                <div
                  key={due.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                    isPaid
                      ? 'border-emerald-200 bg-emerald-50/20 opacity-80'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isGive ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {isGive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{due.description || 'લેજર એન્ટ્રી'}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar size={11} /> {due.dueDate}
                        </span>
                        <span>• Ref: {due.transactionRef}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <span className={`font-black text-sm block ${isGive ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {isGive ? '+' : '-'}₹{due.amountInRupees.toLocaleString('en-IN')}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {due.status}
                      </span>
                    </div>

                    {isGive && !isPaid && (
                      <div className="flex items-center gap-1">
                        {/* Due-specific WhatsApp Reminder button */}
                        <button
                          onClick={() => handleSendWhatsAppReminder(due.amountInRupees, due.transactionRef, due.description)}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors"
                          title="Send Due-specific WhatsApp Reminder"
                        >
                          <MessageCircle size={14} />
                        </button>
                        {/* Due-specific UPI QR button */}
                        <button
                          onClick={() => onOpenQr(due)}
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <QrCode size={12} />
                          <span>QR</span>
                        </button>
                      </div>
                    )}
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
