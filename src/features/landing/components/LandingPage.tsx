import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  QrCode, 
  MessageCircle, 
  Smartphone, 
  Globe, 
  Users, 
  Sparkles, 
  ArrowRight, 
  Check, 
  CheckCircle2, 
  HelpCircle, 
  FileText, 
  Scale, 
  Download, 
  ExternalLink,
  ChevronDown,
  Building2,
  Database,
  KeyRound,
  TrendingUp,
  Receipt
} from 'lucide-react';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';
import { TermsOfServiceModal } from './TermsOfServiceModal';
import { 
  ShaderBackdrop, 
  CountUp, 
  SpotlightCard, 
  MagneticButton,
  BrandLogo
} from '../../../shared/components';

interface LandingPageProps {
  language: 'gu' | 'hi' | 'en';
  onLanguageChange: (lang: 'gu' | 'hi' | 'en') => void;
  isLoggedIn?: boolean;
  onOpenApp?: () => void;
  onLoginWithOAuth?: () => void;
  onOpenLoginModal?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onLanguageChange,
  isLoggedIn = false,
  onOpenApp,
  onLoginWithOAuth,
  onOpenLoginModal,
}) => {
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setActiveFaq(prev => (prev === idx ? null : idx));
  };

  const handleAction = () => {
    if (isLoggedIn && onOpenApp) {
      onOpenApp();
    } else if (onLoginWithOAuth) {
      onLoginWithOAuth();
    } else if (onOpenLoginModal) {
      onOpenLoginModal();
    }
  };

  return (
    <div className="relative min-h-screen text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* 1. Ambient WebGL Shader Canvas from Shaders.com */}
      <ShaderBackdrop interactive={true} />

      {/* 2. Sticky Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <BrandLogo size={42} animated />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-lg tracking-tight">ઉઘરાણી</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  Ugharani
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 font-medium">
                {language === 'gu' ? 'ડિજિટલ ખાતાવહી અને ચુકવણી કેન્દ્ર' : 'Digital Ledger & Verification Hub'}
              </p>
            </div>
          </div>

          {/* Center Navigation Links (Hidden on small mobile) */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">
              {language === 'gu' ? 'ફીચર્સ' : language === 'hi' ? 'फीचर्स' : 'Features'}
            </a>
            <a href="#pricing" className="hover:text-blue-600 transition-colors">
              {language === 'gu' ? 'ભવિષ્યનું પ્રાઇસિંગ (Plans)' : language === 'hi' ? 'प्लान्स (Pricing)' : 'Future Plans'}
            </a>
            <a href="#privacy" className="hover:text-blue-600 transition-colors">
              {language === 'gu' ? 'પ્રાઇવસી પોલિસી' : language === 'hi' ? 'प्राइवेसी' : 'Privacy & Security'}
            </a>
            <a href="#faq" className="hover:text-blue-600 transition-colors">
              {language === 'gu' ? 'પ્રશ્નોત્તરી (FAQ)' : language === 'hi' ? 'सवाल-जवाब' : 'FAQ'}
            </a>
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher Dropdown / Buttons */}
            <div className="flex items-center p-1 bg-white/70 backdrop-blur-sm rounded-xl border border-slate-200">
              {(['gu', 'hi', 'en'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => onLanguageChange(l)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                    language === l
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {l === 'gu' ? 'ગુ' : l === 'hi' ? 'हि' : 'EN'}
                </button>
              ))}
            </div>

            {/* Primary Action Button with Magnetic micro-interaction */}
            <MagneticButton
              onClick={handleAction}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-600/25 transition-all"
            >
              {isLoggedIn ? (
                <>
                  <span>{language === 'gu' ? 'એપ ખોલો' : 'Open App'}</span>
                  <ArrowRight size={15} />
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#fff"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#fff"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#fff"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#fff"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{language === 'gu' ? 'Google સાઇન-ઇન' : 'Sign in with Google'}</span>
                </>
              )}
            </MagneticButton>
          </div>
        </div>
      </header>

      {/* 3. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 backdrop-blur-xs border border-blue-200/80 text-blue-700 text-xs font-bold shadow-xs">
                <Sparkles size={14} className="text-blue-600 animate-pulse" />
                <span>
                  {language === 'gu'
                    ? 'વેપારીઓ માટે ૧૦૦% સુરક્ષિત ડિજિટલ ખાતાવહી'
                    : '100% Safe Digital Ledger for Modern Merchants'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
                {language === 'gu' ? (
                  <>
                    તમારી ઉઘરાણી <span className="text-blue-600">ઝડપી</span> બનાવો, ખાતાવહી <span className="text-indigo-600">સુરક્ષિત</span> રાખો.
                  </>
                ) : language === 'hi' ? (
                  <>
                    अपनी उघराणी <span className="text-blue-600">तेज</span> बनाएं, बहीखाता <span className="text-indigo-600">सुरक्षित</span> रखें।
                  </>
                ) : (
                  <>
                    Accelerate Business <span className="text-blue-600">Collections</span> with Zero Commission UPI.
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {language === 'gu'
                  ? 'ગ્રાહકો પાસેથી બાકી લેણાં સરળતાથી મેળવો, ૧-ક્લિકમાં WhatsApp પર ઓટોમેટિક UPI લિંક સાથે રિમાઇન્ડર મોકલો, ડાયનેમિક QR કોડથી પેમેન્ટ સ્વીકારો અને 100% સુરક્ષિત ઓફલાઇન ડેટા જાળવો.'
                  : 'Track customer balances, send 1-click WhatsApp payment reminders with instant UPI links, accept zero-fee QR payments, and keep your business records completely offline-first and protected.'}
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <MagneticButton
                  onClick={handleAction}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-xl shadow-blue-500/25 hover:shadow-blue-500/35 transition-all transform hover:-translate-y-0.5"
                >
                  <span>
                    {isLoggedIn
                      ? (language === 'gu' ? 'ખાતાવહી ડેશબોર્ડ પર જાઓ' : 'Open Dashboard')
                      : (language === 'gu' ? 'Google સાથે મફત શરૂ કરો' : 'Start Free with Google')}
                  </span>
                  <ArrowRight size={17} />
                </MagneticButton>

                <a
                  href="#features"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-sm shadow-xs transition-all"
                >
                  <span>{language === 'gu' ? 'બધા ફીચર્સ જુઓ' : 'Explore Features'}</span>
                  <ChevronDown size={15} className="text-slate-400" />
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-slate-500">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-emerald-600" />
                  <span>NPCI UPI Compliant</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock size={15} className="text-blue-600" />
                  <span>256-bit Local Storage</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe size={15} className="text-indigo-600" />
                  <span>ગુજરાતી • हिन्दी • English</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Mockup Column with Spotlight & CountUp */}
            <div className="lg:col-span-5 relative">
              <SpotlightCard
                variant="blue"
                className="relative mx-auto max-w-sm rounded-3xl p-5 shadow-2xl border-slate-200/90 space-y-4"
              >
                {/* Mock Card: Summary Header */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3 shadow-md">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold">શ્રી ગણેશ ટેક્સટાઇલ્સ (Demo)</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                      Live Khata
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block uppercase font-medium">તમારે લેવાના (Receivables)</span>
                    <div className="text-2xl font-black text-emerald-400">
                      <CountUp value={34500} prefix="₹" />
                    </div>
                  </div>
                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-300 border-t border-slate-700">
                    <span>ગ્રાહકો: 14 પક્ષકારો</span>
                    <span className="text-slate-400">
                      આપવાના: <CountUp value={12000} prefix="₹" />
                    </span>
                  </div>
                </div>

                {/* Mock Item 1: Live Transliteration Demo (Demo Customer 1) */}
                <div className="p-3.5 rounded-2xl bg-white/70 border border-slate-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                      રાશ
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {language === 'gu' ? 'રાહુલ શર્મા (Rahul Sharma)' : language === 'hi' ? 'राहुल शर्मा (Rahul Sharma)' : 'Rahul Sharma'}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {language === 'gu' ? 'અમદાવાદ • +91 98765 43210' : 'Ahmedabad • +91 98765 43210'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-rose-600 block leading-tight">
                      <CountUp value={4500} prefix="₹" />
                    </div>
                    <span className="text-[9px] font-bold text-rose-500 uppercase tracking-tight">લેવાના (GET)</span>
                  </div>
                </div>

                {/* Mock Item 2: Demo Customer 2 */}
                <div className="p-3 rounded-2xl bg-white/70 border border-slate-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                      પ્રપ
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">
                        {language === 'gu' ? 'પ્રિયંક પટેલ (Priyank Patel)' : language === 'hi' ? 'प्रियंक पटेल (Priyank Patel)' : 'Priyank Patel'}
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        {language === 'gu' ? 'સુરત • +91 98250 12345' : 'Surat • +91 98250 12345'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xs text-emerald-600 block leading-tight">
                      <CountUp value={2100} prefix="₹" />
                    </div>
                    <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-tight">આપવાના (GIVE)</span>
                  </div>
                </div>

                {/* Mock Item: WhatsApp Reminder Preview */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                    <MessageCircle size={15} className="text-emerald-600" />
                    <span>WhatsApp ૧-ક્લિક રીમાઇન્ડર</span>
                  </div>
                  <p className="text-[11px] text-emerald-900 leading-relaxed font-mono">
                    {language === 'gu'
                      ? 'નમસ્તે રાહુલ જી, બાકી રકમ ₹4,500 ની ચુકવણી માટે UPI લિંક: upi://pay?pa=demo.store@upi'
                      : 'Hello Rahul, payment reminder for ₹4,500: upi://pay?pa=demo.store@upi'}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] inline-flex items-center gap-1 shadow-xs">
                      <QrCode size={11} />
                      <span>QR Payment</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-bold text-[10px]">
                      0% Commission
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Features Section with SpotlightCards */}
      <section id="features" className="py-20 bg-white/70 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-blue-100 text-blue-700">
              {language === 'gu' ? 'મુખ્ય સુવિધાઓ' : 'Core Features'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {language === 'gu'
                ? 'વેપારની દરેક ઉઘરાણી સરળ અને વ્યવસ્થિત'
                : 'Engineered for Indian Merchants, Built for Growth'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {language === 'gu'
                ? 'ખાતાવહી લખવાથી લઈને સીધા બેંક ખાતામાં પૈસા મેળવવા સુધીના તમામ ટૂલ્સ એક જ જગ્યાએ.'
                : 'From managing ledger transactions to instant direct bank settlements via NPCI UPI.'}
            </p>
          </div>

          {/* Feature Grid with SpotlightCards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <SpotlightCard variant="blue" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Receipt size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૧. સ્માર્ટ ડિજિટલ ખાતાવહી' : '1. Smart Khatabook Ledger'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'ગ્રાહકો પાસેથી "લેવાના" અને સપ્લાયરોને "આપવાના" હિસાબનું ૧૦૦% ચોક્કસ ચોખ્ખું બેલેન્સ (Net Balance) ઓટોમેટિક ગણાઈ જાય છે.'
                  : 'Automated credit and debit ledger computation. Know your exact net receivables and payables without manual accounting books.'}
              </p>
            </SpotlightCard>

            {/* Feature 2 */}
            <SpotlightCard variant="emerald" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <QrCode size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૨. ડાયનેમિક NPCI UPI QR કોડ' : '2. Dynamic UPI QR Generator'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'દરેક બિલ મુજબ ચોક્કસ રકમ સાથેનો UPI QR કોડ જનરેટ થાય છે. Google Pay, PhonePe, Paytm કે BHIM થી પૈસા સીધા તમારા બેંક ખાતામાં જમા થાય છે.'
                  : 'Generate bill-specific dynamic QR codes compliant with NPCI specifications. Direct merchant bank settlements with zero transaction fees.'}
              </p>
            </SpotlightCard>

            {/* Feature 3 */}
            <SpotlightCard variant="emerald" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <MessageCircle size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૩. ૧-ક્લિક WhatsApp રિમાઇન્ડર' : '3. 1-Click WhatsApp Reminders'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'ગ્રાહકને સન્માનપૂર્વક ગુજરાતી, હિન્દી કે અંગ્રેજીમાં બાકી રકમની સીધી UPI ચુકવણી લિંક સાથે WhatsApp મેસેજ મોકલી શકાય છે.'
                  : 'Send respectful payment reminders with automated deep-linked UPI payment URLs directly to customer WhatsApp with one tap.'}
              </p>
            </SpotlightCard>

            {/* Feature 4 */}
            <SpotlightCard variant="blue" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <Globe size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૪. રીયલ-ટાઇમ લિપિ ટ્રાન્સલિટરેશન' : '4. Real-time Name Transliteration'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'અંગ્રેજીમાં લખેલા ગ્રાહકના નામ ભાષા સ્વિચ કરતાં જ આપમેળે ગુજરાતી અથવા હિન્દીમાં કન્વર્ટ થઈ જાય છે (દા.ત. "naman" ➡️ "નમન").'
                  : 'Instant bidirectional transliteration engine converts English names and locations into regional Gujarati and Hindi scripts dynamically.'}
              </p>
            </SpotlightCard>

            {/* Feature 5 */}
            <SpotlightCard variant="default" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Users size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૫. મલ્ટી-મર્ચન્ટ એકાઉન્ટ સ્વિચર' : '5. Multi-Tenant Merchant Switcher'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'જો તમારી પાસે એક કરતાં વધુ દુકાન કે પેઢી હોય, તો એક જ ડિવાઇસમાંથી એકાઉન્ટ સ્વિચ કરી શકો છો અને બિનજરૂરી ખાતા રિમૂવ કરી શકો છો.'
                  : 'Manage multiple businesses, branches, or family firms in one interface. Switch accounts instantly or remove obsolete profiles safely.'}
              </p>
            </SpotlightCard>

            {/* Feature 6 */}
            <SpotlightCard variant="default" className="p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <KeyRound size={24} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? '૬. ૪-અંકનો PIN લૉક & બેંક UTR સુરક્ષા' : '6. 4-Digit PIN Lock & Fraud Verification'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'તમારી ખાતાવહી કોઈપણ ખોલી ન શકે તે માટે ૪-અંકનો સુરક્ષા PIN લૉક અને નકલી પેમેન્ટ સ્ક્રીનશોટથી બચવા માટે બેંક UTR નંબર ચેકર સિસ્ટમ.'
                  : 'Secure your app with a 4-digit PIN lock screen, verify 12-digit bank reference numbers (UTR) against tampering, and export offline backups.'}
              </p>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* 5. Future Paid Plans & Pricing Section with SpotlightCards */}
      <section id="pricing" className="py-20 bg-slate-50/70 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              {language === 'gu' ? 'પ્રાઇસિંગ અને ભવિષ્યની યોજના' : 'Pricing & Product Roadmap'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {language === 'gu'
                ? 'હાલમાં ૧૦૦% મફત, ભવિષ્યમાં પરવડે તેવા પ્લાન્સ'
                : 'Free Today, Transparent & Affordable Tomorrow'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {language === 'gu'
                ? 'હાલના તમામ વેપારીઓ માટે મૂળભૂત ખાતાવહી હંમેશા મફત રહેશે. વધારાની અદ્યતન સુવિધાઓ માટે ભવિષ્યમાં પ્રીમિયમ પ્લાન રજૂ થશે.'
                : 'All foundational ledger tools remain perpetually free. Optional paid upgrades will support automated cloud sync and enterprise invoicing.'}
            </p>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Plan 1: Starter Free (Current) */}
            <SpotlightCard
              variant="emerald"
              className="p-7 border-emerald-300 shadow-sm flex flex-col justify-between relative"
            >
              <div className="space-y-4">
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wide">
                  {language === 'gu' ? 'હાલમાં ચાલુ (ACTIVE NOW)' : 'ACTIVE NOW'}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xl">
                    {language === 'gu' ? 'મફત સ્ટાર્ટર (Free Starter)' : 'Free Starter'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {language === 'gu' ? 'નાના વેપારીઓ અને દુકાનદારો માટે' : 'For individual retailers & merchants'}
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">₹0</span>
                  <span className="text-xs text-slate-400 font-semibold">/ {language === 'gu' ? 'જીવનભર મફત' : 'Lifetime Free'}</span>
                </div>

                <ul className="space-y-2.5 pt-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? 'અનલિમિટેડ ગ્રાહકો અને લેણાં હિસાબ' : 'Unlimited customers & due records'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? 'ડાયનેમિક NPCI UPI QR કોડ્સ (Zero Fee)' : 'Dynamic UPI QR codes (Zero fees)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? 'WhatsApp ૧-ક્લિક UPI રિમાઇન્ડર મેસેજ' : 'WhatsApp 1-click reminders'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? 'મફત Gmail મલ્ટી-ડિવાઇસ ક્લાઉડ સિંક' : 'Free multi-device Gmail cloud sync'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? '૪-અંકનો સુરક્ષા PIN એપ લૉક' : '4-Digit PIN App lock security'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? '૨૫૬-બીટ લોકલ ડેટા અને CSV / JSON બેકઅપ' : 'Local storage & CSV / JSON export'}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={handleAction}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-colors shadow-xs"
                >
                  {isLoggedIn ? (language === 'gu' ? 'ડેશબોર્ડ પર જાઓ' : 'Go to Dashboard') : (language === 'gu' ? 'હમણાં મફત વાપરો' : 'Use Free Now')}
                </button>
              </div>
            </SpotlightCard>

            {/* Plan 2: Pro Business (Active via Code) */}
            <SpotlightCard
              variant="default"
              className="p-7 border-2 border-amber-400 shadow-xl flex flex-col justify-between relative bg-white/95"
            >
              <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider shadow-xs">
                {language === 'gu' ? 'કોડ સાથે સક્રિય (AVAILABLE WITH CODE)' : 'ACTIVE WITH PRO CODE'}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xl flex items-center gap-1.5">
                    <span>{language === 'gu' ? 'બિઝનેસ પ્રો (Pro Plan)' : 'Business Pro'}</span>
                    <Sparkles size={16} className="text-amber-500" />
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {language === 'gu' ? 'ટેક્સટાઇલ પેઢી અને હોલસેલર્સ માટે' : 'For growing traders & textile firms'}
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">₹199</span>
                  <span className="text-xs text-slate-400 font-semibold">/ {language === 'gu' ? 'મહિનો (પ્રો કોડથી ફ્રી)' : 'mo (Free with Code)'}</span>
                </div>

                <ul className="space-y-2.5 pt-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2 font-semibold text-blue-900">
                    <Sparkles size={16} className="text-blue-600 shrink-0" />
                    <span>{language === 'gu' ? 'સ્ટાર્ટર પ્લાનના તમામ ફીચર્સ' : 'Everything in Starter'}</span>
                  </li>
                  <li className="flex items-center gap-2 font-semibold text-slate-900">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    <span>{language === 'gu' ? 'ઉધરાણી એજિંગ અને રિસ્ક એનાલિસિસ (0–60+ દિવસ)' : 'Due Aging & Risk Analysis (0–60+ days)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-blue-500 shrink-0" />
                    <span>{language === 'gu' ? 'વ્યાજ / લેટ-ફી કેલ્ક્યુલેટર અને WhatsApp નોટિસ' : 'Interest & late-fee calculator + WhatsApp notice'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-blue-500 shrink-0" />
                    <span>{language === 'gu' ? 'Tally XML એક્સપોર્ટ અને પ્રિન્ટ ઓડિટ PDF' : 'Tally XML export & printable audit PDF'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-blue-500 shrink-0" />
                    <span>{language === 'gu' ? '૧૦૦% એડ-ફ્રી અનુભવ (No Banner Ads)' : '100% ad-free experience'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-blue-500 shrink-0" />
                    <span>{language === 'gu' ? 'GST ઇન્વૉઇસિંગ અને બિઝનેસ બ્રાન્ડિંગ' : 'GST e-invoicing & business branding'}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <MagneticButton
                  onClick={onOpenApp}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black text-xs transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>{language === 'gu' ? 'એપ્લિકેશનમાં પ્રો કોડ સક્રિય કરો' : 'Redeem Pro Code in App'}</span>
                </MagneticButton>
              </div>
            </SpotlightCard>

            {/* Plan 3: Enterprise */}
            <SpotlightCard
              variant="blue"
              className="p-7 border border-slate-200 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-xl">
                    {language === 'gu' ? 'એન્ટરપ્રાઇઝ મિલ' : 'Enterprise'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {language === 'gu' ? 'મોટી મિલ્સ અને ડિસ્ટ્રિબ્યુશન નેટવર્ક' : 'For large mills & multi-branch firms'}
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900">Custom</span>
                  <span className="text-xs text-slate-400 font-semibold">/ {language === 'gu' ? 'વાર્ષિક' : 'Yearly'}</span>
                </div>

                <ul className="space-y-2.5 pt-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-indigo-500 shrink-0" />
                    <span>{language === 'gu' ? 'અનલિમિટેડ ટીમ અને સ્ટાફ રોલ્સ' : 'Unlimited team member roles'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-indigo-500 shrink-0" />
                    <span>{language === 'gu' ? 'ડેડિકેટેડ બેકઅપ સર્વર અને API' : 'Dedicated backup server & APIs'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-indigo-500 shrink-0" />
                    <span>{language === 'gu' ? '૨૪/૭ પ્રાયોરિટી ફોન સપોર્ટ' : '24/7 Priority phone support'}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <a
                  href="mailto:support@ugharani.app?subject=Ugharani%20Enterprise%20Inquiry"
                  className="w-full inline-flex items-center justify-center py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
                >
                  {language === 'gu' ? 'સંપર્ક કરો (Contact Us)' : 'Contact Sales'}
                </a>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* 6. Privacy & Security Section with SpotlightCards */}
      <section id="privacy" className="py-20 bg-white/70 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">
              {language === 'gu' ? 'સુરક્ષા અને પોલિસી' : 'Security & Privacy Center'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {language === 'gu'
                ? 'તમારો વેપાર ડેટા ૧૦૦% ગોપનીય અને સુરક્ષિત'
                : 'Built with Stringent Data Protection & Google Compliance'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {language === 'gu'
                ? 'અમે કોઈપણ વેપારી કે ગ્રાહકનો ડેટા વેચતા નથી કે શેર કરતા નથી. તમામ રેકોર્ડ્સ તમારા પોતાના ડિવાઇસમાં સુરક્ષિત રહે છે.'
                : 'Ugharani operates with strict client-side encryption, direct NPCI settlements, and compliant Google identity services.'}
            </p>
          </div>

          {/* Privacy Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SpotlightCard variant="blue" className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Database size={20} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? 'ઓફલાઇન-ફર્સ્ટ લોકલ સ્ટોરેજ (Zero Data Selling)' : 'Offline-First Local Storage'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'ગ્રાહકોની યાદી, ફોન નંબરો અને બાકી હિસાબ તમારા પોતાના ફોન/કમ્પ્યુટરના લોકલ સ્ટોરેજમાં રહે છે. અમારું સર્વર તમારા ગ્રાહકોના વ્યક્તિગત સંપર્કો સ્ટોર કરતું નથી.'
                  : 'Customer phone numbers and dues remain securely in your local browser sandbox. We never harvest, monetize, or sell merchant contacts to third parties.'}
              </p>
            </SpotlightCard>

            <SpotlightCard variant="emerald" className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? 'NPCI UPI સીધી ચુકવણી (Zero Intermediary)' : 'Direct Bank Settlements'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'ઉઘરાણી એપ કોઈપણ પેમેન્ટ પોતાના ખાતામાં રોકી રાખતી નથી. પૈસા ગ્રાહકના બેંક ખાતામાંથી સીધા તમારા વેપારી UPI ID માં જમા થાય છે.'
                  : 'We do not escrow or pool money. QR codes directly trigger NPCI UPI inter-bank routing directly into your registered merchant VPA.'}
              </p>
            </SpotlightCard>

            <SpotlightCard variant="blue" className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <Globe size={20} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? 'Google OAuth લઘુત્તમ પરવાનગી' : 'Minimal Google OAuth Scopes'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'Google Sign-In ફક્ત સુરક્ષિત વેપારી લોગિન (Name, Email, Profile Picture) માટે વપરાય છે. એપ તમારા પર્સનલ ઇમેઇલ્સ કે ફાઇલો ક્યારેય વાંચતી નથી.'
                  : 'We strictly request basic Google identity scopes (name and email) solely to authenticate multi-tenant merchant sessions.'}
              </p>
            </SpotlightCard>

            <SpotlightCard variant="default" className="p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Download size={20} />
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? 'સંપૂર્ણ ડેટા એક્સપોર્ટ અને ડિલીટનો અધિકાર' : 'Data Portability & Complete Erasure'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {language === 'gu'
                  ? 'તમે ગમે ત્યારે તમારો હિસાબ સુરક્ષિત JSON ફાઇલ તરીકે ડાઉનલોડ કરી શકો છો અથવા ૧-ક્લિકમાં ડિવાઇસમાંથી હંમેશ માટે બધો ડેટા ડિલીટ કરી શકો છો.'
                  : 'You have full sovereignty over your records. Download your raw database backup anytime, or permanently wipe all session records.'}
              </p>
            </SpotlightCard>
          </div>

          {/* Policy Document Modal Triggers */}
          <div className="p-6 rounded-3xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {language === 'gu' ? 'સંપૂર્ણ કાયદેસર દસ્તાવેજો અને નીતિઓ વાંચો:' : 'Review Official Policy Documents:'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'gu' ? 'DPDP Act, IT Act 2000 અને Google Developer Policies મુજબ તૈયાર કરાયેલ' : 'Compliant with DPDP Act 2023 and Google Developer Verification Guidelines'}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setIsPrivacyOpen(true)}
                className="px-4 py-2 rounded-xl bg-white border border-blue-300 hover:bg-blue-50 text-blue-700 font-bold text-xs transition-colors shadow-xs"
              >
                {language === 'gu' ? 'ગોપનીયતા નીતિ (Privacy Policy)' : 'Privacy Policy'}
              </button>
              <button
                onClick={() => setIsTermsOpen(true)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors shadow-xs"
              >
                {language === 'gu' ? 'સેવાની શરતો (Terms)' : 'Terms of Service'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section id="faq" className="py-20 bg-slate-50/70 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-slate-200 text-slate-700">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {language === 'gu' ? 'વારંવાર પૂછાતા પ્રશ્નો (FAQ)' : 'Frequently Asked Questions'}
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: language === 'gu' ? 'શું ઉઘરાણી એપ વાપરવી મફત છે?' : 'Is Ugharani free to use?',
                a: language === 'gu'
                  ? 'હા! હાલમાં બધા કોર ફીચર્સ (ખાતાવહી હિસાબ, UPI QR કોડ જનરેશન, WhatsApp રિમાઇન્ડર્સ અને PIN લૉક) તમામ વેપારીઓ માટે ૧૦૦% મફત છે.'
                  : 'Yes! All core bookkeeping, dynamic QR generation, WhatsApp reminders, and PIN security features are 100% free for merchants.',
              },
              {
                q: language === 'gu' ? 'ભવિષ્યમાં પેઇડ વર્ઝન આવશે ત્યારે મારો ડેટા જતો રહેશે?' : 'What happens when future paid plans launch?',
                a: language === 'gu'
                  ? 'ના, તમારો ડેટા હંમેશા સુરક્ષિત રહેશે! હાલના મફત સ્ટાર્ટર પ્લાનનો ડેટા કોઈપણ કાપ વગર ચાલુ રહેશે. પેઇડ પ્લાન ફક્ત ઓટો-SMS અને મલ્ટી-ડિવાઇસ ક્લાઉડ સિંક જેવા વૈકલ્પિક એડવાન્સ્ડ ફીચર્સ માટે જ રહેશે.'
                  : 'Your existing data remains completely safe. Starter bookkeeping will stay available, while future Pro plans will only be required for optional features like automated SMS gateways and cloud team sync.',
              },
              {
                q: language === 'gu' ? 'શું આ એપ ઇન્ટરનેટ વગર (ઓફલાઇન) કામ કરે છે?' : 'Does the app work offline?',
                a: language === 'gu'
                  ? 'હા, ઉઘરાણી સંપૂર્ણપણે ઓફલાઇન-ફર્સ્ટ આર્કિટેક્ચર પર બનેલી છે. તમે ઇન્ટરનેટ વગર પણ નવા વ્યવહાર દાખલ કરી શકો છો અને હિસાબ જોઈ શકો છો.'
                  : 'Yes, Ugharani is built offline-first. Your records remain accessible and interactive even when you have intermittent connectivity.',
              },
              {
                q: language === 'gu' ? 'ગ્રાહક પૈસા ચૂકવે ત્યારે કમિશન કપાય છે?' : 'Is any transaction commission deducted?',
                a: language === 'gu'
                  ? 'બિલકુલ નહીં! બધા પેમેન્ટ્સ NPCI UPI પ્રોટોકોલથી સીધા તમારા વેપારી બેંક ખાતામાં જમા થાય છે. કોઈ પણ પ્રકારનું કમિશન લેવામાં આવતું નથી.'
                  : 'Zero commission. Payments route directly from customer UPI apps into your designated bank VPA with 0% cut.',
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200 overflow-hidden transition-all shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-180 text-blue-600' : ''}`}
                  />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Bottom CTA Banner */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {language === 'gu'
              ? 'આજે જ તમારી પેઢીની ઉઘરાણી ડિજિટલ અને સુરક્ષિત બનાવો'
              : 'Empower Your Business Collections Today'}
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl mx-auto leading-relaxed">
            {language === 'gu'
              ? 'કોઈ છુપો ચાર્જ નથી, કોઈ કાગળિયાં નથી. માત્ર ૧ મિનિટમાં Google સાઇન-ઇન કરીને તમારો હિસાબ શરૂ કરો.'
              : 'Zero hidden fees. Zero credit card needed. Start organizing your business receivables in less than 60 seconds.'}
          </p>
          <div className="pt-2">
            <MagneticButton
              onClick={handleAction}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white hover:bg-slate-100 text-blue-700 font-extrabold text-sm shadow-xl transition-all transform hover:-translate-y-0.5"
            >
              <span>
                {isLoggedIn
                  ? (language === 'gu' ? 'ખાતાવહીમાં પ્રવેશ કરો' : 'Open My Ledger')
                  : (language === 'gu' ? 'Google થી તુરંત શરૂ કરો' : 'Get Started Free with Google')}
              </span>
              <ArrowRight size={17} />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-slate-900/95 backdrop-blur-md text-slate-400 text-xs py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <BrandLogo size={34} />
              <span className="font-extrabold text-white text-base">ઉઘરાણી (Ugharani)</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
              <a href="#features" className="hover:text-white transition-colors">
                {language === 'gu' ? 'ફીચર્સ' : 'Features'}
              </a>
              <a href="#pricing" className="hover:text-white transition-colors">
                {language === 'gu' ? 'પ્રાઇસિંગ' : 'Pricing'}
              </a>
              <button
                onClick={() => setIsPrivacyOpen(true)}
                className="hover:text-white transition-colors"
              >
                {language === 'gu' ? 'ગોપનીયતા નીતિ' : 'Privacy Policy'}
              </button>
              <button
                onClick={() => setIsTermsOpen(true)}
                className="hover:text-white transition-colors"
              >
                {language === 'gu' ? 'સેવાની શરતો' : 'Terms of Service'}
              </button>
              <a
                href="mailto:support@ugharani.app"
                className="hover:text-white transition-colors"
              >
                support@ugharani.app
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} Ugharani Digital Ledger. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <span>Made with pride for Indian & Gujarati Merchants</span>
              <span>🇮🇳</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        language={language}
      />

      <TermsOfServiceModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
        language={language}
      />
    </div>
  );
};
