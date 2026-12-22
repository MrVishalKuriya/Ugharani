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
          'પ્રો પ્લાન બંધ કરવામાં આવ્યો છે.',
          'प्रो प्लान बंद कर दिया गया है।',
          'Business Pro plan deactivated.'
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
    if (onToggleCloudSync) {
      onToggleCloudSync(val);
      setFeedback({
        type: 'success',
        message: val
          ? loc(
              language,
              'મફત ક્લાઉડ સિંક સફળતાપૂર્વક ચાલુ થયું (Cloud Sync ON).',
              'मुफ़्त क्लाउड सिंक सफलतापूर्वक चालू हुआ (Cloud Sync ON)।',
              'Free Cloud Auto-Sync turned ON.'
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
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <div 
        className="relative w-full h-[100dvh] bg-white overflow-hidden flex flex-col"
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
              'બિઝનેસ પ્રો સાથે એજિંગ એનાલિસિસ, વ્યાજ કેલ્ક્યુલેટર, Tally XML અને PDF ઓડિટ રિપોર્ટ મેળવો.',
              'बिजनेस प्रो के साथ एजिंग विश्लेषण, ब्याज कैलकुलेटर, Tally XML और PDF ऑडिट रिपोर्ट पाएं।',
              'Unlock aging analysis, interest calculator, Tally XML export, printable audit PDF & ad-free mode with Business Pro.'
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

          {/* Pro Benefits Checklist */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              {loc(language, 'બિઝનેસ પ્રોમાં મળતા એડવાન્સ ટૂલ્સ', 'बिजनेस प्रो के एडवांस टूल्स', 'Advanced Tools Unlocked with Pro')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'ઉધરાણી એજિંગ અને રિસ્ક એનાલિસિસ', 'बकाया एजिंग व रिस्क विश्लेषण', 'Due Aging & Risk Analysis')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, '0–15, 16–30, 31–60 અને 60+ દિવસનું વિશ્લેષણ', '0–15, 16–30, 31–60 और 60+ दिनों का विश्लेषण', '0–15, 16–30, 31–60 & 60+ days buckets')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'વ્યાજ / લેટ-ફી કેલ્ક્યુલેટર', 'ब्याज / लेट-फी कैलकुलेटर', 'Interest & Late-Fee Calculator')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'કસ્ટમ વ્યાજ દર અને WhatsApp નોટિસ', 'कस्टम ब्याज दर और WhatsApp नोटिस', 'Custom annual % rate + WhatsApp notice')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, 'Tally XML અને પ્રિન્ટ PDF ઓડિટ', 'Tally XML और प्रिंट PDF ऑडिट', 'Tally XML & Printable Audit PDF')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'એકાઉન્ટિંગ XML અને સ્વચ્છ સ્ટેટમેન્ટ પ્રિન્ટ', 'अकाउंटिंग XML व साफ स्टेटमेंट प्रिंट', 'One-click Tally XML & clean print view')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {loc(language, '૧૦૦% એડ-ફ્રી અનુભવ', '१००% विज्ञापन-मुक्त अनुभव', 'Ad-Free Experience')}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {loc(language, 'કોઈ જાહેરાત વગર ઝડપી કામકાજ', 'बिना विज्ञापन के तेज कामकाज', 'Zero banner ads across all screens')}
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
                'એડવાન્સ બિઝનેસ રિપોર્ટ્સ, વ્યાજ કેલ્ક્યુલેટર, Tally XML અને એડ-ફ્રી અનુભવ માટે પ્રો કોડ દાખલ કરો:',
                'एडवांस बिजनेस रिपोर्ट, ब्याज कैलकुलेटर, Tally XML और विज्ञापन-मुक्त अनुभव के लिए प्रो कोड दर्ज करें:',
                'Enter your Pro activation code to unlock Aging Analysis, Interest Calculator, Tally XML & Ad-Free mode:'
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
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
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

