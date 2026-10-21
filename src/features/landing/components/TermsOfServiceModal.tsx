import React from 'react';
import { X, FileText, CheckCircle2, AlertTriangle, Scale, ShieldAlert } from 'lucide-react';

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: 'gu' | 'hi' | 'en';
}

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({
  isOpen,
  onClose,
  language = 'gu',
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Scale size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base leading-tight">
                {language === 'gu'
                  ? 'સેવાની શરતો અને નીતિઓ (Terms of Service & Policies)'
                  : language === 'hi'
                  ? 'सेवा की शर्तें एवं नीतियां (Terms & Policies)'
                  : 'Terms of Service & Usage Policies'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {language === 'gu'
                  ? 'ઉઘરાણી ડિજિટલ ખાતાવહી પ્લેટફોર્મ વપરાશ નિયમો'
                  : 'Ugharani Digital Ledger Platform Agreement'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200/60 text-slate-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Section 1 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <FileText size={16} className="text-indigo-600" />
              <span>
                {language === 'gu'
                  ? '૧. સેવાનો ઉપયોગ અને યોગ્યતા (Acceptable Use Policy)'
                  : '1. Service Scope & Acceptable Usage'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'ઉઘરાણી સિસ્ટમ કાયદેસર વ્યવસાયિક હિસાબ-કિતાબ, ટેક્સટાઇલ અને વેપારી ખાતાવહી મેનેજ કરવા માટે બનાવવામાં આવી છે. વપરાશકર્તા પોતે દાખલ કરેલા તમામ ગ્રાહકોના નામ, રકમ અને વ્યવહારોની ચોકસાઈ માટે જવાબદાર રહેશે.'
                : 'Ugharani is designated for legitimate commercial bookkeeping, invoicing, and receivable reconciliation. Users are solely accountable for the accuracy of ledger inputs, customer details, and recorded entries.'}
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <ShieldAlert size={16} className="text-amber-600" />
              <span>
                {language === 'gu'
                  ? '૨. નાણાકીય લેવડ-દેવડ અને બેંક ડિસ્ક્લેમર (Banking Disclaimer)'
                  : '2. Payment Disclaimer & Direct Settlements'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'બધા UPI વ્યવહારો NPCI અને તમારા પોતાના બેંક સર્વર વચ્ચે સીધા થાય છે. કોઈપણ બેંકિંગ નિષ્ફળતા, સર્વર ડાઉનટાઇમ અથવા અનઅધિકૃત UPI PIN ઉપયોગ માટે ઉઘરાણી પ્લેટફોર્મ જવાબદાર રહેશે નહીં. વિવાદના કિસ્સામાં તમારા UTR / NPCI રેફરન્સ નંબર વડે તમારી સંબંધિત બેંકનો સંપર્ક કરવો.'
                : 'All transactions take place peer-to-peer or peer-to-merchant via NPCI network protocols. Ugharani does not escrow or touch funds. In case of payment disputes, kindly utilize the 12-digit Bank UTR reference with your beneficiary bank.'}
            </p>
          </div>

          {/* Section 3 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <AlertTriangle size={16} className="text-blue-600" />
              <span>
                {language === 'gu'
                  ? '૩. ભવિષ્યનું પેઇડ મોડેલ અને ફેર યુસેજ (Future Paid Plans & Fair Usage)'
                  : '3. Roadmap, Future Paid Features & Fair Usage'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'હાલના તમામ મૂળભૂત ખાતાવહી ફીચર્સ વેપારીઓ માટે મફત રહેશે. ભવિષ્યમાં પ્રીમિયમ ક્લાઉડ બેકઅપ, સ્વચાલિત SMS સેવાઓ અને GST ઇ-ઇન્વૉઇસિંગ જેવા એડવાન્સ્ડ ફીચર્સ સબસ્ક્રિપ્શન આધારિત પેઇડ પ્લાન તરીકે ઓફર કરવામાં આવી શકે છે. કોઈપણ પેઇડ પ્લાન લાગુ કરતા પહેલા વપરાશકર્તાને આગોતરી સૂચના આપવામાં આવશે.'
                : 'Core bookkeeping features are currently offered free of charge. Future advanced capabilities (such as automated SMS gateways, cloud team sync, and GST compliance modules) will be offered under optional paid subscription tiers with prior notice.'}
            </p>
          </div>

          {/* Section 4 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>
                {language === 'gu'
                  ? '૪. સ્થાનિક કાયદા અને અધિકારક્ષેત્ર (Governing Law & Jurisdiction)'
                  : '4. Governing Law & Dispute Resolution'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'આ શરતો ભારતના પ્રવર્તમાન આઇટી કાયદા (Information Technology Act 2000) અને ડિજિટલ પર્સનલ ડેટા પ્રોટેક્શન (DPDP) ના નિયમો હેઠળ સંચાલિત રહેશે. કોઈપણ વિવાદ સુરત / ગુજરાત ન્યાયક્ષેત્ર હેઠળ રહેશે.'
                : 'These terms are governed by the laws of India, including the Information Technology Act 2000. Any legal proceedings shall be subject to the exclusive jurisdiction of the courts of Gujarat, India.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-all"
          >
            {language === 'gu' ? 'શરતો સ્વીકાર્ય છે (I Agree & Close)' : 'I Agree & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
