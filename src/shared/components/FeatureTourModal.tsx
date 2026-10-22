import React, { useState, useEffect } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle, 
  BarChart3, 
  Users, 
  FileText, 
  QrCode, 
  Zap, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { loc } from '../utils/localeStrings';

export interface TourStep {
  id: string;
  targetId: string;
  route: string;
  badge: { gu: string; hi: string; en: string };
  title: { gu: string; hi: string; en: string };
  description: { gu: string; hi: string; en: string };
  useCase: { gu: string; hi: string; en: string };
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'khatabook-summary',
    targetId: 'tour-khatabook-cards',
    route: '/dues',
    badge: { 
      gu: '📊 સ્ટેપ ૧ / ૫ • મુખ્ય ડેશબોર્ડ', 
      hi: '📊 स्टेप १ / ५ • मुख्य डैशबोर्ड', 
      en: '📊 Step 1 of 5 • Dashboard' 
    },
    title: { 
      gu: 'લેવાના અને આપવાના રૂપિયાની સમરી', 
      hi: 'लेने और देने वाले पैसों की समरी', 
      en: 'Real-time Khatabook Balance Cards' 
    },
    description: {
      gu: 'દુકાન કે ધંધાના કુલ હિસાબની લાઈવ સમરી અહીં દેખાય છે.',
      hi: 'दुकान या व्यापार के कुल हिसाब की लाइव समरी यहाँ दिखती है।',
      en: 'Live overview of your entire business cashflow at a glance.'
    },
    useCase: {
      gu: '💡 ઉપયોગ: તમારે માર્કેટમાંથી કોની પાસેથી કેટલા રૂપિયા લેવાના છે (લેવાના બાકી) અને સપ્લાયરને કેટલા ચૂકવવાના છે (આપવાના બાકી) તે ઓટોમેટીક ગણાઈને ચોખ્ખું દેખાશે.',
      hi: '💡 उपयोग: बाज़ार से किससे कितने पैसे लेने हैं (लेने बाकी) और सप्लायर को कितने देने हैं (देने बाकी) यह स्वचालित रूप से साफ़ दिखाई देगा।',
      en: '💡 Use Case: Instantly see total receivables ("You will get") from customers and total payables ("You will give") to suppliers with automated real-time calculations.'
    },
    icon: BarChart3,
    accentColor: 'from-blue-600 to-indigo-600',
  },
  {
    id: 'customers-management',
    targetId: 'tour-customers-section',
    route: '/customers',
    badge: { 
      gu: '👥 સ્ટેપ ૨ / ૫ • પાર્ટી ખાતાવહી', 
      hi: '👥 स्टेप २ / ५ • पार्टी खाता', 
      en: '👥 Step 2 of 5 • Party Management' 
    },
    title: { 
      gu: 'ગ્રાહક અને વેપારી ખાતાવહી (Parties)', 
      hi: 'ग्राहक एवं व्यापारी खाता (Parties)', 
      en: 'Customer & Supplier Profiles' 
    },
    description: {
      gu: 'તમારા બધા ગ્રાહકો અને સપ્લાયર્સની ડિજિટલ ડાયરી.',
      hi: 'आपके सभी ग्राहकों और सप्लायर्स की डिजिटल डायरी।',
      en: 'Centralized directory for all customer and supplier records.'
    },
    useCase: {
      gu: '💡 ઉપયોગ: નવો ગ્રાહક ઉમેરો, WhatsApp નંબર, GSTIN અને ક્રેડિટ મર્યાદા (Credit Limit) સેટ કરો. ગ્રાહક પર ક્લિક કરતા જ તેના બધા વ્યવહારો અને ખાતાવહી સ્ટેટમેન્ટ મળી જશે.',
      hi: '💡 उपयोग: नया ग्राहक जोड़ें, WhatsApp नंबर, GSTIN और क्रेडिट सीमा सेट करें। ग्राहक पर क्लिक करते ही सारे लेन-देन और स्टेटमेंट मिल जाएंगे।',
      en: '💡 Use Case: Add party names, WhatsApp numbers, GSTIN, and credit limits. Click any customer to instantly review their complete transaction history and statement.'
    },
    icon: Users,
    accentColor: 'from-emerald-600 to-teal-600',
  },
  {
    id: 'dues-ledger',
    targetId: 'tour-dues-ledger',
    route: '/dues',
    badge: { 
      gu: '✍️ સ્ટેપ ૩ / ૫ • દૈનિક ઉઘરાણી', 
      hi: '✍️ स्टेप ३ / ५ • दैनिक वसूली', 
      en: '✍️ Step 3 of 5 • Dues Ledger' 
    },
    title: { 
      gu: 'ઉધાર-જમા વ્યવહારની એન્ટ્રી (Dues Ledger)', 
      hi: 'उधार-जमा लेन-देन की एंट्री (Dues Ledger)', 
      en: 'Track Dues & Overdue Balances' 
    },
    description: {
      gu: 'રોજબરોજ માલ ઉધાર આપ્યો હોય કે પેમેન્ટ મળ્યું હોય તેની નોંધણી.',
      hi: 'रोज़ाना माल उधार दिया हो या भुगतान मिला हो उसकी प्रविष्टि।',
      en: 'Record day-to-day credit sales, advances, and pending dues.'
    },
    useCase: {
      gu: '💡 ઉપયોગ: તારીખ અને રકમ સાથે નવી એન્ટ્રી કરો. પાકતી તારીખ (Due Date) વટાવી ચૂકેલા બિલ લાલ રંગના એલર્ટ સાથે અલગ દેખાશે જેથી સમયસર ઉઘરાણી થઈ શકે.',
      hi: '💡 उपयोग: तारीख और राशि के साथ नई एंट्री करें। देय तिथि (Due Date) पार कर चुके बिल लाल अलर्ट के साथ दिखेंगे ताकि समय पर तगादा हो सके।',
      en: '💡 Use Case: Record give/get transactions with due dates. Overdue balances are highlighted with smart red warning alerts so no collection is ever missed.'
    },
    icon: FileText,
    accentColor: 'from-amber-600 to-orange-600',
  },
  {
    id: 'smart-upi-qr',
    targetId: 'tour-qr-fab',
    route: '/dues',
    badge: { 
      gu: '📲 સ્ટેપ ૪ / ૫ • સ્માર્ટ UPI', 
      hi: '📲 स्टेप ४ / ५ • स्मार्ट UPI', 
      en: '📲 Step 4 of 5 • Smart UPI & QR' 
    },
    title: { 
      gu: 'ડાયનેમિક UPI QR કોડ અને પેમેન્ટ સ્કેનર', 
      hi: 'डायनेमिक UPI QR कोड एवं पेमेंट स्कैनर', 
      en: 'Dynamic UPI QR & Receipt Scanner' 
    },
    description: {
      gu: 'ઝડપી ડિજિટલ પેમેન્ટ સ્વીકારો અને કેમેરાથી વેરિફાય કરો.',
      hi: 'तेज़ डिजिटल भुगतान स्वीकारें और कैमरे से सत्यापित करें।',
      en: 'Accept digital UPI payments and auto-verify receipts.'
    },
    useCase: {
      gu: '💡 ઉપયોગ: ગ્રાહકને ચોક્કસ રકમનો QR કોડ બતાવો જેથી ભૂલ વગર સીધા તમારા બેંક ખાતામાં પૈસા જમા થાય. ગ્રાહકે મોકલેલો સ્ક્રીનશોટ સ્કેન કરી બેંક રેફરન્સ નંબર સાથે મેળવો.',
      hi: '💡 उपयोग: ग्राहक को सटीक राशि का QR दिखाएं जिससे सीधे बैंक खाते में पैसे जमा हों। ग्राहक का भेजा स्क्रीनशॉट स्कैन कर बैंक UTR नंबर जांचें।',
      en: '💡 Use Case: Present dynamic QR codes pre-filled with the exact due amount directly to your bank account. Use the Camera FAB to scan and verify payment receipts in seconds.'
    },
    icon: QrCode,
    accentColor: 'from-purple-600 to-indigo-600',
  },
  {
    id: 'cloud-sync',
    targetId: 'tour-sync-badge',
    route: '/dues',
    badge: { 
      gu: '⚡ સ્ટેપ ૫ / ૫ • લાઈવ સિંક', 
      hi: '⚡ स्टेप ५ / ५ • लाइव सिंक', 
      en: '⚡ Step 5 of 5 • Real-time Sync' 
    },
    title: { 
      gu: 'બધા ડિવાઇસમાં લાઈવ સિંક (Google Cloud Sync)', 
      hi: 'सभी डिवाइस में लाइव सिंक (Google Cloud Sync)', 
      en: 'Multi-Device Real-Time Sync' 
    },
    description: {
      gu: 'મોબાઈલ, ટેબલેટ કે કમ્પ્યુટર - બધી જગ્યાએ એક જ લાઈવ ડેટા.',
      hi: 'मोबाइल, टैबलेट या कंप्यूटर - सभी जगह एक ही लाइव डेटा।',
      en: 'Seamless real-time sync across mobile, tablet, and desktop.'
    },
    useCase: {
      gu: '💡 ઉપયોગ: એક જ Google એકાઉન્ટથી તમારા ફોન અને દુકાનના PC બંનેમાં લોગિન કરો. એક ડિવાઇસમાંથી એન્ટ્રી કે ડિલીટ કરશો એટલે બીજા બધા ડિવાઇસમાં 0.1 સેકન્ડમાં લાઈવ દેખાશે.',
      hi: '💡 उपयोग: एक ही Google खाते से फोन और दुकान के PC दोनों में लॉगिन करें। एक डिवाइस में एंट्री या डिलीट करने पर सभी डिवाइस में तुरंत लाइव दिखेगा।',
      en: '💡 Use Case: Log in with the same Google account on all your devices. Any Create, Update, or Delete syncs across all screens in sub-50ms via WebSockets.'
    },
    icon: Zap,
    accentColor: 'from-blue-600 to-cyan-600',
  },
];

interface FeatureTourModalProps {
  isOpen: boolean;
  language: 'gu' | 'hi' | 'en';
  onClose: () => void;
  onNavigateTab?: (route: string) => void;
}

export function FeatureTourModal({
  isOpen,
  language,
  onClose,
  onNavigateTab,
}: FeatureTourModalProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  const step = TOUR_STEPS[currentStepIndex];

  // Navigate app route to show relevant screen if supported
  useEffect(() => {
    if (isOpen && step && onNavigateTab) {
      onNavigateTab(step.route);
    }
  }, [isOpen, currentStepIndex, step, onNavigateTab]);

  if (!isOpen || !step) return null;

  const isFinalStep = currentStepIndex === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isFinalStep) {
      handleComplete();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    try {
      localStorage.setItem('ugharani_tour_completed', 'true');
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.65 },
      });
    } catch {
      // Ignore
    }
    onClose();
  };

  const handleSkip = () => {
    try {
      localStorage.setItem('ugharani_tour_completed', 'true');
    } catch {
      // Ignore
    }
    onClose();
  };

  const IconComponent = step.icon;
  const currentBadge = step.badge[language] || step.badge.en;
  const currentTitle = step.title[language] || step.title.en;
  const currentDesc = step.description[language] || step.description.en;
  const currentUseCase = step.useCase[language] || step.useCase.en;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden transform transition-all"
        role="dialog"
        aria-modal="true"
      >
        {/* Header Gradient Top Bar */}
        <div className={`p-5 sm:p-6 bg-gradient-to-r ${step.accentColor} text-white relative`}>
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold text-white tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              {currentBadge}
            </span>

            {/* Skip Tour Button */}
            <button
              onClick={handleSkip}
              className="text-white/80 hover:text-white px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-white/10 transition-colors"
              title="Skip Tour"
            >
              {loc(language, 'સ્કીપ કરો (Skip)', 'स्किप करें (Skip)', 'Skip Tour')}
            </button>
          </div>

          <div className="flex items-center gap-3.5 mt-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-inner">
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white leading-snug">
                {currentTitle}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-0.5 line-clamp-1">
                {currentDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Detailed Use Case Card */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 text-slate-700 text-xs sm:text-sm leading-relaxed shadow-xs">
            <p className="font-medium text-slate-800">
              {currentUseCase}
            </p>
          </div>

          {/* Quick Flow Hint */}
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium px-1">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              {loc(
                language,
                'આ સુવિધા તમારા બધા ડિવાઇસમાં આપોઆપ ઉપલબ્ધ છે.',
                'यह सुविधा आपके सभी उपकरणों में स्वचालित रूप से उपलब्ध है।',
                'This feature is ready-to-use across all your connected devices.'
              )}
            </span>
          </div>

          {/* Interactive Progress Indicators (Dots) */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentStepIndex 
                    ? 'w-7 bg-blue-600' 
                    : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
                aria-label={`Go to step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          {/* Back Button */}
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              currentStepIndex === 0
                ? 'opacity-0 pointer-events-none'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200/60'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{loc(language, 'પાછળ', 'पीछे', 'Back')}</span>
          </button>

          {/* Skip / Next / Got It Button */}
          <div className="flex items-center gap-2">
            {!isFinalStep ? (
              <>
                <button
                  onClick={handleSkip}
                  className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 rounded-xl transition-colors"
                >
                  {loc(language, 'સ્કીપ', 'स्किप', 'Skip')}
                </button>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all"
                >
                  <span>{loc(language, 'આગળ વધો', 'आगे बढ़ें', 'Next')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all hover:scale-102"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{loc(language, 'બરાબર છે, સમજાઈ ગયું! (Start App)', 'ठीक है, समझ आ गया! (शुरू करें)', "Got It, Let's Start!")}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

