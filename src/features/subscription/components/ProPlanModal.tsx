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
        message: language === 'gu' 
          ? 'પ્રો પ્લાન અને ક્લાઉડ સિંક સંપૂર્ણપણે બંધ કરવામાં આવ્યું છે - ૧૦૦% ઓફલાઇન મોડ સુરક્ષિત છે.' 
          : 'Business Pro & Cloud Sync completely turned OFF. 100% offline local mode.'
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || (language === 'gu' ? 'સ્વિચ કરવામાં ભૂલ આવી' : 'Error updating status'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleSync = (val: boolean) => {
    if (val && !isPro) {
      setFeedback({
        type: 'error',
        message: language === 'gu'
          ? 'ક્લાઉડ સિંક ચાલુ કરવા માટે માન્ય પ્રો એક્ટિવેશન કોડ દાખલ કરવો જરૂરી છે.'
          : 'A valid Pro activation code is required to enable Cloud Auto-Sync.'
      });
      return;
    }
    if (onToggleCloudSync) {
      onToggleCloudSync(val);
      setFeedback({
        type: 'success',
        message: val
          ? (language === 'gu' ? 'ક્લાઉડ સિંક સફળતાપૂર્વક ચાલુ થયું (Cloud Sync ON).' : 'Cloud Auto-Sync turned ON.')
          : (language === 'gu' ? 'ક્લાઉડ સિંક સફળતાપૂર્વક બંધ કર્યું (Cloud Sync OFF).' : 'Cloud Auto-Sync turned OFF.')
      });
    }
  };

  const handleActivate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activationCode.trim()) {
      setFeedback({
        type: 'error',
        message: language === 'gu' 
          ? 'કૃપા કરીને એક્ટિવેશન કોડ દાખલ કરો.' 
          : 'Please enter an activation code.',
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
        message: err.message || (language === 'gu' ? 'કોડ સક્રિય કરવામાં ભૂલ આવી.' : 'Failed to activate code.'),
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
                  ? (language === 'gu' ? 'પ્રો સભ્યપદ સક્રિય' : 'PRO MEMBERSHIP ACTIVE') 
                  : (language === 'gu' ? 'પ્રીમિયમ અપગ્રેડ' : 'PREMIUM UPGRADE')}
              </span>
              <h2 className="text-xl font-black text-white leading-tight">
                {language === 'gu' ? 'ઉઘરાણી બિઝનેસ પ્રો (Business Pro)' : 'Ugharani Business Pro'}
              </h2>
            </div>
          </div>

          <p className="text-xs text-white/85 mt-2 max-w-md">
            {language === 'gu'
              ? 'એક જ જીમેઇલ લૉગિનથી મોબાઇલ, ટેબ્લેટ અને કોમ્પ્યુટર વચ્ચે ૧૦૦% રિયલ-ટાઇમ ક્લાઉડ સિંક મેળવો.'
              : 'Real-time multi-device cloud sync: access identical live data across all your phones, tablets, and PCs.'}
          </p>

          {/* Current Status Pill */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isPro 
                ? 'bg-amber-100 text-amber-900 shadow-xs' 
                : 'bg-blue-900/60 text-blue-100 border border-blue-400/30'
            }`}>
              <ShieldCheck size={14} className={isPro ? 'text-amber-600' : 'text-blue-300'} />
              <span>{isPro 
                ? (language === 'gu' ? 'હાલનો પ્લાન: બિઝનેસ પ્રો' : 'Active Plan: Business Pro') 
                : (language === 'gu' ? 'હાલનો પ્લાન: ફ્રી સ્ટાર્ટર' : 'Current Plan: Free Starter')}</span>
            </span>

            {isPro && (
              <button
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 hover:bg-white/30 text-white transition-colors"
              >
                <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                <span>{isSyncing 
                  ? (language === 'gu' ? 'સિંક થઈ રહ્યું છે...' : 'Syncing...') 
                  : (language === 'gu' ? 'હમણાં સિંક કરો' : 'Sync All Devices')}</span>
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
                {language === 'gu' ? 'મલ્ટી-ડિવાઇસ સિંક ફીચર (Multi-Device Sync)' : 'Multi-Device Sync Feature'}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'gu'
                ? 'હવે તમે ઓફિસના પીસી પર બિલ બનાવો કે મોબાઇલમાં ઉઘરાણી એન્ટ્રી કરો - એક જ જીમેઇલથી બંને ડિવાઇસમાં એક સરખો ડેટા લાઈવ જોવા મળશે.'
                : 'Create invoices on your desktop PC or log dues on your mobile phone: identical data is updated live on every device logged into your Gmail.'}
            </p>
          </div>

          {/* Pro Benefits Checklist */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              {language === 'gu' ? 'પ્રો પ્લાનમાં સમાવિષ્ટ તમામ સુવિધાઓ' : 'Included in Pro Plan'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {language === 'gu' ? 'લાઇવ ક્લાઉડ સિંક' : 'Live Cloud Sync'}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {language === 'gu' ? 'બધા ડિવાઇસમાં એક સરખો ડેટા' : 'Same data across all devices'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {language === 'gu' ? 'ઓટોમેટિક ડેટા બેકઅપ' : 'Automated Cloud Backup'}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {language === 'gu' ? 'મોબાઇલ બદલાય તો પણ ડેટા સુરક્ષિત' : 'Data safe when changing phones'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {language === 'gu' ? 'GST ઇન્વૉઇસિંગ' : 'GST Billing & Export'}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {language === 'gu' ? 'પ્રોફેશનલ PDF બિલિંગ' : 'Professional invoices & PDF'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">
                    {language === 'gu' ? 'અમર્યાદિત ગ્રાહકો' : 'Unlimited Customers'}
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {language === 'gu' ? 'કોઈ એન્ટ્રી મર્યાદા નથી' : 'No restrictions on dues'}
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
                {language === 'gu' ? 'પ્રો એક્ટિવેશન કોડ (Redeem Pro Code)' : 'Redeem Pro Activation Code'}
              </h4>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              {language === 'gu'
                ? 'જો તમારી પાસે પ્રો એક્ટિવેશન કોડ હોય તો અહીં દાખલ કરી ક્લાઉડ સિંક ચાલુ કરો:'
                : 'Enter your Pro redemption code below to unlock multi-device cloud sync:'}
            </p>

            <form onSubmit={handleActivate} className="flex gap-2">
              <input
                type="text"
                value={activationCode}
                onChange={e => setActivationCode(e.target.value.toUpperCase())}
                placeholder={language === 'gu' ? 'પ્રો કોડ દાખલ કરો' : 'Enter Pro Code'}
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
                <span>{language === 'gu' ? 'સક્રિય કરો' : 'Activate'}</span>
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
                  {language === 'gu' ? 'ક્લાઉડ ઓટો-સિંક સ્વિચ (Cloud Auto-Sync)' : 'Cloud Auto-Sync Switch'}
                </span>
                <span className="text-[11px] text-slate-500">
                  {isCloudSyncEnabled 
                    ? (language === 'gu' ? 'ચાલુ છે: બધા ડિવાઇસમાં ડેટા સિંક થશે' : 'ON: Live sync active')
                    : (language === 'gu' ? 'બંધ છે: ૧૦૦% ઓફલાઇન મોડ સક્રિય' : 'OFF: 100% offline local mode')}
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
                  {language === 'gu' ? 'પ્રો પ્લાન સક્રિય છે' : 'Business Pro Active'}
                </span>
                <span className="text-[11px] text-amber-700">
                  {language === 'gu' ? 'પ્રો પ્લાન રદ કરવા માટે અહીં ક્લિક કરો' : 'Click if you wish to turn off Pro'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleDeactivatePro}
                disabled={isSubmitting}
                className="px-3 py-1.5 rounded-xl font-bold text-xs bg-rose-100 text-rose-700 hover:bg-rose-200 transition-colors"
              >
                {language === 'gu' ? 'પ્રો બંધ કરો (Deactivate)' : 'Deactivate Pro'}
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
                ? (language === 'gu' ? 'ક્લાઉડ સિંક બંધ છે (Sync OFF)' : 'Cloud Sync: OFF (Offline Mode)')
                : syncState.lastSyncedAt 
                ? `${language === 'gu' ? 'છેલ્લું સિંક:' : 'Last Synced:'} ${syncState.lastSyncedAt.toLocaleTimeString()}`
                : (language === 'gu' ? 'ક્લાઉડ સિંક તૈયાર' : 'Cloud Sync Ready')}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors"
          >
            {language === 'gu' ? 'બંધ કરો' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
