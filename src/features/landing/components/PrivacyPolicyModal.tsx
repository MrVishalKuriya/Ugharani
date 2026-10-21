import React from 'react';
import { X, ShieldCheck, Lock, Database, Globe, UserCheck, CheckCircle } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: 'gu' | 'hi' | 'en';
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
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
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base leading-tight">
                {language === 'gu'
                  ? 'ગોપનીયતા નીતિ (Privacy Policy)'
                  : language === 'hi'
                  ? 'गोपनीयता नीति (Privacy Policy)'
                  : 'Privacy Policy & Data Protection'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {language === 'gu'
                  ? 'છેલ્લે અપડેટ: ૨૧ ઓક્ટોબર, ૨૦૨૬ • DPDP Act & Google Compliant'
                  : 'Last updated: Oct 21, 2026 • DPDP Act & Google Compliant'}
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

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          {/* Section 1 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Database size={16} className="text-blue-600" />
              <span>
                {language === 'gu'
                  ? '૧. સ્થાનિક ડેટા સુરક્ષા અને ઝીરો-સર્વર સ્ટોરેજ (Offline-First Local Storage)'
                  : '1. Local Data Protection & Offline-First Storage'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'ઉઘરાણી (Ugharani) એપ્લિકેશન ઓફલાઇન-ફર્સ્ટ સિદ્ધાંત પર કાર્ય કરે છે. તમારા ગ્રાહકોની યાદી, બાકી ઉઘરાણીની રકમ, ફોન નંબર અને વ્યવહાર વિગતો તમારા પોતાના બ્રાઉઝર અને ડિવાઇસના સુરક્ષિત લોકલ સ્ટોરેજ (IndexedDB / LocalStorage) માં સાચવવામાં આવે છે. અમે તમારા વેપાર કે ગ્રાહકોનો ડેટા કોઈપણ તૃતીય પક્ષને વેચતા કે ભાડે આપતા નથી.'
                : 'Ugharani operates on an offline-first architecture. Your customer ledger, dues, balances, and phone records are stored in encrypted client-side local storage on your device. We do not sell, rent, or monetize your business data.'}
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Globe size={16} className="text-emerald-600" />
              <span>
                {language === 'gu'
                  ? '૨. Google Identity & OAuth પ્રમાણીકરણ (Google OAuth Policy Compliance)'
                  : '2. Google OAuth & Identity Security'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'Google Sign-In નો ઉપયોગ ફક્ત વેપારીના સુરક્ષિત લોગિન અને ઓળખની ખાતરી માટે થાય છે. એપ્લિકેશન ફક્ત મૂળભૂત પ્રોફાઇલ માહિતી (તમારું નામ, ઈમેલ અને પ્રોફાઇલ ફોટો) મેળવે છે. એપ્લિકેશન ક્યારેય તમારા વ્યક્તિગત ઇમેઇલ્સ, સંપર્કો કે Google Drive ફાઇલો વાંચતી નથી.'
                : 'Google Sign-In is exclusively utilized for merchant identity verification. We only access standard OAuth scopes (name, email address, profile picture). The application never inspects personal emails, private contacts, or external Google Drive files.'}
            </p>
          </div>

          {/* Section 3 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Lock size={16} className="text-indigo-600" />
              <span>
                {language === 'gu'
                  ? '૩. NPCI UPI નાણાકીય સુરક્ષા અને સીધી ચુકવણી (Zero Payment Intermediary)'
                  : '3. NPCI UPI Compliance & Direct Settlements'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'ઉઘરાણી એપ્લિકેશન પેમેન્ટ ગેટવે કે વોલેટ નથી. અમે વેપારી કે ગ્રાહકના પૈસા હોલ્ડ કરતા નથી. જ્યારે ગ્રાહક QR કોડ સ્કેન કરે છે ત્યારે NPCI સ્પેસિફિકેશન મુજબ પૈસા ગ્રાહકના બેંક ખાતામાંથી સીધા વેપારીના VPA / UPI ID માં જમા થાય છે. તે ૧૦૦% મધ્યસ્થી-મુક્ત (Direct Bank-to-Bank) વ્યવહાર છે.'
                : 'Ugharani is not a payment intermediary or wallet. Generated UPI QR codes adhere to NPCI UPI specifications, routing payments directly from customer bank accounts into your registered UPI VPA with 0% commission.'}
            </p>
          </div>

          {/* Section 4 */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <UserCheck size={16} className="text-amber-600" />
              <span>
                {language === 'gu'
                  ? '૪. ડેટા નિકાસ અને કાઢી નાખવાનો અધિકાર (Data Export & Right to be Forgotten)'
                  : '4. Data Portability & Complete Erasure'}
              </span>
            </h4>
            <p className="text-xs text-slate-600">
              {language === 'gu'
                ? 'તમારી પાસે કોઈપણ સમયે તમારો સંપૂર્ણ ખાતાવહી ડેટા JSON ફાઇલ તરીકે ડાઉનલોડ કરવાનો અધિકાર છે. તેમજ સેટિંગ્સ સ્ક્રીન પરથી "ડેટા વાઇપ કરો" ક્લિક કરીને અથવા એકાઉન્ટ સ્વિચરમાંથી "ખાતું કાઢી નાખો" દબાવીને તમારા ઉપકરણમાંથી તમામ ડેટા કાયમ માટે રિમૂવ કરી શકો છો.'
                : 'You retain full ownership of your records. You can export a full JSON backup anytime from Settings, or erase all local records permanently via the Wipe Data and Account Removal tools.'}
            </p>
          </div>

          {/* Contact Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <p className="font-bold text-slate-900 mb-1">
              {language === 'gu' ? 'પ્રાઇવસી ઓફિસર સંપર્ક વિગત:' : 'Privacy Officer Contact:'}
            </p>
            <p>Email: <a href="mailto:vishalpravinbhai6@gmail.com" className="text-blue-600 hover:underline">vishalpravinbhai6@gmail.com</a></p>
            <p>Developer & Publisher: Vishal Patel / Ugharani Multi-Tenant Ledger System</p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-all"
          >
            {language === 'gu' ? 'સમજાયું (Close)' : 'I Understand & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
