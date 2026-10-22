import React, { useState } from 'react';
import { 
  X, 
  Crown, 
  CheckCircle2, 
  Sparkles, 
  Cloud, 
  Smartphone, 
  ShieldCheck, 
  RefreshCw, 
  KeyRound, 
  Zap,
  ArrowRight,
  Info
} from 'lucide-react';
import { UserAccount, AppLanguage } from '../../../shared/types';
import { SyncState } from '../../../shared/lib/syncService';
import { loc } from '../../../shared/utils/localeStrings';

interface ProPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  language: AppLanguage;
  isSyncing: boolean;
  syncState: SyncState;
  isCloudSyncEnabled?: boolean;
  onToggleCloudSync?: (val?: boolean) => void;
  onActivatePro: (code: string) => Promise<{ success: boolean; message: string }>;
  onTogglePro: () => Promise<void>;
  onTriggerSync: () => Promise<void>;
}

export const ProPlanModal: React.FC<ProPlanModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  language,
  isSyncing,
  syncState,
  isCloudSyncEnabled = false,
  onToggleCloudSync,
  onActivatePro,
  onTogglePro,
  onTriggerSync,
}) => {
  const [activationCode, setActivationCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const isPro = Boolean(currentUser?.isPro);

  const handleDeactivatePro = async () => {
    if (!isPro) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await onTogglePro();
      setFeedback({
        type: 'success',
        message: loc(
          language,
          'પ્રો પ્લાન અને ક્લાઉડ સિંક સંપૂર્ણપણે બંધ કરવામાં આવ્યું છે - ૧૦૦% ઓફલાઇન મોડ સુરક્ષિત છે.',
          'प्रो प्लान और क्लाउड सिंक पूरी तरह बंद कर दिया गया है - १००% ऑफलाइन मोड सुरक्षित है।',
          'Business Pro & Cloud Sync completely turned OFF. 100% offline local mode.'
        ),
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || loc(language, 'સ્વિચ કરવામાં ભૂલ આવી', 'स्विच करने में त्रुटि हुई', 'Error updating status'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleSync = (val: boolean) => {
    if (val && !isPro) {
      setFeedback({
        type: 'error',
        message: loc(
          language,
          'ક્લાઉડ સિંક ચાલુ કરવા માટે માન્ય પ્રો એક્ટિવેશન કોડ દાખલ કરવો જરૂરી છે.',
          'क्लाउड सिंक चालू करने के लिए मान्य प्रो एक्टिवेशन कोड दर्ज करना आवश्यक है।',
          'A valid Pro activation code is required to enable Cloud Auto-Sync.'
        ),
      });
      return;
    }
    if (onToggleCloudSync) {
      onToggleCloudSync(val);
      setFeedback({
        type: 'success',
        message: val
          ? loc(
              language,
              'ક્લાઉડ સિંક સફળતાપૂર્વક ચાલુ થયું (Cloud Sync ON).',
              'क्लाउड सिंक सफलतापूर्वक चालू हुआ (Cloud Sync ON)।',
              'Cloud Auto-Sync turned ON.'
            )
          : loc(
              language,
              'ક્લાઉડ સિંક સફળતાપૂર્વક બંધ કર્યું (Cloud Sync OFF).',
              'क्लाउड सिंक सफलतापूर्वक बंद किया गया (Cloud Sync OFF)।',
              'Cloud Auto-Sync turned OFF.'
            ),
      });
    }
  };

  const handleActivate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activationCode.trim()) {
      setFeedback({
        type: 'error',
        message: loc(
          language,
          'કૃપા કરીને એક્ટિવેશન કોડ દાખલ કરો.',
          'कृपया एक्टिवेशन कोड दर्ज करें।',
          'Please enter an activation code.'
        ),
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await onActivatePro(activationCode.trim());
      if (res.success) {
        setFeedback({ type: 'success', message: res.message });
        setActivationCode('');
      } else {
        setFeedback({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || loc(language, 'કોડ સક્રિય કરવામાં ભૂલ આવી.', 'कोड सक्रिय करने में त्रुटि हुई।', 'Failed to activate code.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`p-6 pb-5 text-white relative ${
          isPro 
            ? 'bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500' 
            : 'bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800'
        }`}>
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-2xl ${isPro ? 'bg-amber-400/30' : 'bg-white/15'} backdrop-blur-md`}>
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90 flex items-center gap-1">
                <Sparkles size={12} />
                {isPro 
                  ? loc(language, 'પ્રો સભ્યપદ સક્રિય', 'प्रो सदस्यता सक्रिय', 'PRO MEMBERSHIP ACTIVE') 
                  : loc(language, 'પ્રીમિયમ અપગ્રેડ', 'प्रीमियम अपग्रेड', 'PREMIUM UPGRADE')}
              </span>
              <h2 className="text-xl font-black text-white leading-tight">
                {loc(language, 'ઉઘરાણી બિઝનેસ પ્રો (Business Pro)', 'उघरानी बिजनेस प्रो (Business Pro)', 'Ugharani Business Pro')}
              </h2>
            </div>
          </div>

          <p className="text-xs text-white/85 mt-2 max-w-md">
            {loc(
              language,
              'એક જ જીમેઇલ લૉગિનથી મોબાઇલ, ટેબ્લેટ અને કોમ્પ્યુટર વચ્ચે ૧૦૦% રિયલ-ટાઇમ ક્લાઉડ સિંક મેળવો.',
              'एक ही जीमेल लॉगिन से मोबाइल, टैबलेट और कंप्यूटर के बीच १००% रियल-टाइम क्लाउड सिंक पाएं।',
              'Real-time multi-device cloud sync: access identical live data across all your phones, tablets, and PCs.'
            )}
          </p>

          {/* Current Status Pill */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isPro 
                ? 'bg-amber-100 text-amber-900 shadow-xs' 
                : 'bg-blue-900/60 text-blue-100 border border-blue-400/30'
            }`}>
              <ShieldCheck size={14} className={isPro ? 'text-amber-600' : 'text-blue-300'} />
              <span>
                {isPro 
                  ? loc(language, 'હાલનો પ્લાન: બિઝનેસ પ્રો', 'सक्रिय प्लान: बिजनेस प्रो', 'Active Plan: Business Pro') 
                  : loc(language, 'હાલનો પ્લાન: ફ્રી સ્ટાર્ટર', 'वर्तमान प्लान: फ्री स्टार्टर', 'Current Plan: Free Starter')}
              </span>
            </span>

            {isPro && (
              <button
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 hover:bg-white/30 text-white transition-colors"
              >
                <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                <span>
                  {isSyncing 
                    ? loc(language, 'સિંક થઈ રહ્યું છે...', 'सिंक हो रहा है...', 'Syncing...') 
                    : loc(language, 'હમણાં સિંક કરો', 'अभी सिंक करें', 'Sync All Devices')}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Feedback banner */}
          {feedback && (
            <div className={`p-3.5 rounded-2xl text-xs font-medium flex items-start gap-2.5 ${
              feedback.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              {feedback.type === 'success' ? (
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Info size={16} className="text-rose-600 shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Multi-Device Feature Highlight Card */}
          <div className="bg-gradient-to-br from-blue-50/70 to-indigo-50/40 rounded-2xl p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-xl bg-blue-600 text-white">
                <Smartphone size={16} />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">
                {loc(language, 'મલ્ટી-ડિવાઇસ સિંક ફીચર (Multi-Device Sync)', 'मल्टी-डिवाइस सिंक फीचर', 'Multi-Device Sync Feature')}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {loc(
                language,
                'હવે તમે ઓફિસના પીસી પર બિલ બનાવો કે મોબાઇલમાં ઉઘરાણી એન્ટ્રી કરો - એક જ જીમેઇલથી બંને ડિવાઇસમાં એક સરખો ડેટા લાઈવ જોવા મળશે.',
                'अब आप ऑफिस के पीसी पर बिल बनाएं या मोबाइल में वसूली एंट्री करें - एक ही जीमेल से दोनों डिवाइस में एक जैसा डेटा लाइव दिखेगा।',
                'Create invoices on your desktop PC or log dues on your mobile phone: identical data is updated live on every device logged into your Gmail.'
              )}
            </p>
          </div>

          {/* Pro Benefits Checklist */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              {loc(language, 'પ્રો પ્લાનમાં સમાવિષ્ટ તમામ સુવિધાઓ', 'प्रो प्लान में शामिल सभी सुविधाएं', 'Included in Pro Plan')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'લાઇવ ક્લાઉડ સિંક', 'लाइव क्लाउड सिंक', 'Live Cloud Sync')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'બધા ડિવાઇસમાં એક સરખો ડેટા', 'सभी डिवाइस में एक जैसा डेटा', 'Same data across all devices')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'ઓટોમેટિક ડેટા બેકઅપ', 'ऑटोमैटिक डेटा बैकअप', 'Automated Cloud Backup')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'મોબાઇલ બદલાય તો પણ ડેટા સુરક્ષિત', 'मोबाइल बदलने पर भी डेटा सुरक्षित', 'Data safe when changing phones')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'GST ઇન્વૉઇસિંગ', 'GST इनवॉइसिंग', 'GST Billing & Export')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'પ્રોફેશનલ PDF બિલિંગ', 'प्रोफेशनल PDF बिलिंग', 'Professional invoices & PDF')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'અમર્યાદિત ગ્રાહકો', 'असीमित ग्राहक', 'Unlimited Customers')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'કોઈ એન્ટ્રી મર્યાદા નથી', 'कोई एंट्री सीमा नहीं', 'No restrictions on dues')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Activation Code Box */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80">
            <div className="flex items-center gap-2 mb-2">
              <KeyRound size={16} className="text-amber-700" />
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                {loc(language, 'પ્રો એક્ટિવેશન કોડ (Redeem Pro Code)', 'प्रो एक्टिवेशन कोड', 'Redeem Pro Activation Code')}
              </h4>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              {loc(
                language,
                'જો તમારી પાસે પ્રો એક્ટિવેશન કોડ હોય તો અહીં દાખલ કરી ક્લાઉડ સિંક ચાલુ કરો:',
                'यदि आपके पास प्रो एक्टिवेशन कोड है तो यहाँ दर्ज करके क्लाउड सिंक चालू करें:',
                'Enter your Pro redemption code below to unlock multi-device cloud sync:'
              )}
            </p>

            <form onSubmit={handleActivate} className="flex gap-2">
              <input
                type="text"
                value={activationCode}
                onChange={e => setActivationCode(e.target.value.toUpperCase())}
                placeholder={loc(language, 'પ્રો કોડ દાખલ કરો', 'प्रो कोड दर्ज करें', 'Enter Pro Code')}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-xs font-mono font-bold uppercase tracking-wider text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                disabled={isSubmitting || !activationCode.trim()}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
              >
                {isSubmitting ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <Zap size={14} />
                )}
                <span>{loc(language, 'સક્રિય કરો', 'सक्रिय करें', 'Activate')}</span>
              </button>
            </form>
          </div>

          {/* Cloud Auto-Sync Master Switch */}
          <div className={`flex items-center justify-between p-3.5 rounded-2xl border text-xs transition-all ${
            isCloudSyncEnabled 
              ? 'bg-emerald-50/70 border-emerald-200' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${isCloudSyncEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                <Cloud size={16} />
              </div>
              <div>
                <span className="font-bold text-slate-800 block">
                  {loc(language, 'ક્લાઉડ ઓટો-સિંક સ્વિચ (Cloud Auto-Sync)', 'क्लाउड ऑटो-सिंक स्विच', 'Cloud Auto-Sync Switch')}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isCloudSyncEnabled 
                    ? loc(language, 'ચાલુ છે: બધા ડિવાઇસમાં ડેટા સિંક થશે', 'चालू है: सभी डिवाइस में डेटा सिंक होगा', 'ON: Live sync active')
                    : loc(language, 'બંધ છે: ૧૦૦% ઓફલાઇન મોડ સક્રિય', 'बंद है: १००% ऑफ़लाइन मोड सक्रिय', 'OFF: 100% offline local mode')}
                </span>
              </div>
            </div>

            {onToggleCloudSync && (
              <button
                type="button"
                onClick={() => handleToggleSync(!isCloudSyncEnabled)}
                className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCloudSyncEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isCloudSyncEnabled}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isCloudSyncEnabled ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            )}
          </div>

          {/* Pro Active Status & Option to Deactivate */}
          {isPro && (
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs">
              <div>
                <span className="font-bold text-amber-900 block">
                  {loc(language, 'પ્રો પ્લાન સક્રિય છે', 'प्रो प्लान सक्रिय है', 'Business Pro Active')}
                </span>
                <span className="text-[11px] text-amber-700">
                  {loc(language, 'પ્રો પ્લાન રદ કરવા માટે અહીં ક્લિક કરો', 'प्रो प्लान बंद करने के लिए यहाँ क्लिक करें', 'Click if you wish to turn off Pro')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleDeactivatePro}
                disabled={isSubmitting}
                className="px-3 py-1.5 rounded-xl font-bold text-xs bg-rose-100 text-rose-700 hover:bg-rose-200 transition-colors"
              >
                {loc(language, 'પ્રો બંધ કરો (Deactivate)', 'प्रो बंद करें (Deactivate)', 'Deactivate Pro')}
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Cloud size={14} className={isCloudSyncEnabled ? 'text-blue-500' : 'text-slate-400'} />
            <span>
              {!isCloudSyncEnabled
                ? loc(language, 'ક્લાઉડ સિંક બંધ છે (Sync OFF)', 'क्लाउड सिंक बंद है (Sync OFF)', 'Cloud Sync: OFF (Offline Mode)')
                : syncState.lastSyncedAt 
                ? `${loc(language, 'છેલ્લું સિંક:', 'अंतिम सिंक:', 'Last Synced:')} ${syncState.lastSyncedAt.toLocaleTimeString()}`
                : loc(language, 'ક્લાઉડ સિંક તૈયાર', 'क्लाउड सिंक तैयार', 'Cloud Sync Ready')}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
          >
            {loc(language, 'બંધ કરો', 'बंद करें', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};

