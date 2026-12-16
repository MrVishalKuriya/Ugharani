import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ShieldCheck,
  QrCode,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  ChevronDown,
  Wallet,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../../../shared/components';
import { HeroThreeCanvas } from './HeroThreeCanvas';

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
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const heroRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-animate', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const handleAction = () => {
    if (isLoggedIn && onOpenApp) {
      onOpenApp();
    } else if (onLoginWithOAuth) {
      onLoginWithOAuth();
    } else if (onOpenLoginModal) {
      onOpenLoginModal();
    }
  };

  const t = (gu: string, hi: string, en: string) =>
    language === 'gu' ? gu : language === 'hi' ? hi : en;

  const features = [
    {
      icon: FileText,
      color: 'bg-blue-50 text-[#1155CC]',
      title: t('ડિજિટલ ખાતાવહી', 'डिजिटल बहीखाता', 'Digital Khata Ledger'),
      desc: t(
        'ગ્રાહકો અને વેપારીઓના ઉધાર-જમાનો હિસાબ રનિંગ બેલેન્સ સાથે રાખો.',
        'ग्राहकों और सप्लायर का उधार-जमा हिसाब रनिंग बैलेंस के साथ रखें।',
        'Track customer & supplier credit with automatic running balance.'
      ),
    },
    {
      icon: Wallet,
      color: 'bg-emerald-50 text-[#15803D]',
      title: t('દૈનિક રોજમેળ (Cashbook)', 'दैनिक कैशबुक', 'Daily Cashbook'),
      desc: t(
        'રોજની આવક (Cash In) અને જાવક (Cash Out) નો સચોટ હિસાબ.',
        'रोज़ की नकद आवक और जावक का सटीक हिसाब।',
        'Record daily Cash In & Cash Out with instant net balance.'
      ),
    },
    {
      icon: MessageCircle,
      color: 'bg-teal-50 text-teal-700',
      title: t('૧-ક્લિક WhatsApp + UPI QR', '1-क्लिक WhatsApp + UPI QR', '1-Tap WhatsApp & UPI QR'),
      desc: t(
        'બાકી રકમની યાદી સીધી UPI પેમેન્ટ લિંક સાથે WhatsApp પર મોકલો.',
        'बकाया राशि का रिमाइंडर सीधे UPI पेमेंट लिंक के साथ भेजें।',
        'Send payment reminders with instant NPCI UPI QR links on WhatsApp.'
      ),
    },
    {
      icon: Receipt,
      color: 'bg-amber-50 text-amber-700',
      title: t('GST ઇન્વૉઇસ અને રિપોર્ટ', 'GST इनवॉइस और रिपोर्ट', 'GST Bills & Reports'),
      desc: t(
        'પ્રોફેશનલ GST બિલ બનાવો અને PDF / CSV સ્ટેટમેન્ટ ડાઉનલોડ કરો.',
        'प्रोफेशनल GST बिल बनाएं और PDF / CSV स्टेटमेंट डाउनलोड करें।',
        'Create GST invoices and export PDF/CSV party statements anytime.'
      ),
    },
  ];

  const faqs = [
    {
      q: t('શું ઉઘરાણી એપ વાપરવી મફત છે?', 'क्या उघराणी ऐप मुफ्त है?', 'Is Ugharani free to use?'),
      a: t(
        'હા, ખાતાવહી, રોજમેળ અને WhatsApp રિમાઇન્ડર જેવી તમામ મુખ્ય સુવિધાઓ બિલકુલ મફત છે.',
        'हाँ, बहीखाता, कैशबुक और WhatsApp रिमाइंडर जैसी सभी मुख्य सुविधाएँ मुफ्त हैं।',
        'Yes, core digital khata, cashbook, and WhatsApp reminder features are completely free.'
      ),
    },
    {
      q: t('શું મારો ડેટા સુરક્ષિત રહેશે?', 'क्या मेरा डेटा सुरक्षित है?', 'Is my business data safe?'),
      a: t(
        'તમારો ડેટા તમારા ડિવાઇસમાં સુરક્ષિત રહે છે અને Google Cloud Sync દ્વારા બૅકઅપ થાય છે.',
        'आपका डेटा आपके डिवाइस में सुरक्षित रहता है और Google Cloud Sync से बैकअप होता है।',
        'Your ledger stays safe locally and syncs securely via Google Cloud when enabled.'
      ),
    },
    {
      q: t('શું તે મોબાઇલ અને કમ્પ્યુટર બંનેમાં ચાલે છે?', 'क्या यह मोबाइल और कंप्यूटर दोनों में चलता है?', 'Does it work on both phone and desktop?'),
      a: t(
        'હા, ઉઘરાણી મોબાઇલ, ટેબ્લેટ અને ડેસ્કટોપ બ્રાઉઝરમાં ફુલ-સ્ક્રીન અનુભવ સાથે ચાલે છે.',
        'हाँ, उघराणी मोबाइल, टैबलेट और डेस्कटॉप ब्राउज़र में फुल-स्क्रीन अनुभव के साथ चलता है।',
        'Yes, Ugharani is responsive across mobile, tablet, and desktop browsers.'
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size={36} />
            <div className="min-w-0">
              <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight block leading-none">
                {t('ઉઘરાણી', 'उघराणी', 'Ugharani')}
              </span>
              <span className="text-[11px] text-slate-500 font-medium hidden sm:block">
                {t('ડિજિટલ ખાતાવહી', 'डिजिटल बहीखाता', 'Digital Khata')}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs font-bold">
              {(['gu', 'hi', 'en'] as const).map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    language === lang ? 'bg-white text-[#1155CC] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'gu' ? 'ગુ' : lang === 'hi' ? 'हि' : 'EN'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-[0.98]"
            >
              <span>{isLoggedIn ? t('ખાતું ખોલો', 'खाता खोलें', 'Open App') : t('શરૂ કરો', 'शुरू करें', 'Start Free')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section ref={heroRef} className="relative overflow-hidden max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <HeroThreeCanvas />
          <div className="lg:col-span-7 space-y-5 relative z-10 hero-animate">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1155CC] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('ભારતના વેપારીઓ માટે ૧૦૦% મફત', 'भारतीय व्यापारियों के लिए 100% मुफ्त', 'Built for Indian Businesses')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
              {t(
                'તમારા ધંધાની ઉઘરાણી અને રોજમેળ હવે મોબાઇલમાં.',
                'आपके व्यापार का बहीखाता और कैशबुक अब मोबाइल में।',
                'Your Business Khata & UPI Collections, Simplified.'
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t(
                'ગ્રાહકોના બાકી હિસાબ, દૈનિક રોકડ, GST બિલ અને ૧-ક્લિક WhatsApp UPI QR રિમાઇન્ડર — બધું જ એક જ સુરક્ષિત એપમાં.',
                'ग्राहकों का बकाया हिसाब, दैनिक कैशबुक, GST बिल और 1-क्लिक WhatsApp UPI रिमाइंडर — सब कुछ एक ही ऐप में।',
                'Manage customer credit, daily cashbook, GST invoices, and 1-tap WhatsApp UPI reminders in one fast, clean workspace.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleAction}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-md transition-all active:scale-[0.98]"
              >
                <span>{isLoggedIn ? t('ડૅશબોર્ડ ખોલો', 'डैशबोर्ड खोलें', 'Go to Dashboard') : t('Google થી મફત શરૂ કરો', 'Google से मुफ्त शुरू करें', 'Continue with Google')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/about"
                className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-sm sm:text-base transition-colors"
              >
                {t('વધુ જાણો', 'अधिक जानें', 'Learn More')}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" /> {t('કોઈ છુપો ચાર્જ નહીં', 'कोई छिपा शुल्क नहीं', 'No hidden fees')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1155CC]" /> {t('Cloud બૅકઅપ સુરક્ષિત', 'Cloud बैकअप सुरक्षित', 'Cloud backup ready')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-slate-700" /> {t('NPCI UPI QR સપોર્ટ', 'NPCI UPI QR सपोर्ट', 'NPCI UPI QR')}
              </span>
            </div>
          </div>

          {/* Live Ledger Preview Card */}
          <div className="lg:col-span-5 relative z-10 hero-animate">
            <div className="bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-[#1155CC] text-white px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-100 font-semibold">{t('ચોખ્ખો હિસાબ', 'कुल हिसाब', 'Net Ledger')}</p>
                  <p className="text-lg font-extrabold">{t('શ્રી ગણેશ ટ્રેડર્સ', 'श्री गणेश ट्रेडर्स', 'Shree Ganesh Traders')}</p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-white/15 text-xs font-bold">LIVE</span>
              </div>

              <div className="grid grid-cols-2 divide-x divide-slate-200 border-b border-slate-200">
                <div className="p-4">
                  <p className="text-xs font-semibold text-slate-500">{t('તમારે લેવાના', 'आपको लेना है', 'You Will Get')}</p>
                  <p className="text-2xl font-black text-[#15803D] mt-1">₹24,500</p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-slate-500">{t('તમારે આપવાના', 'आपको देना है', 'You Will Give')}</p>
                  <p className="text-2xl font-black text-[#D92D20] mt-1">₹4,200</p>
                </div>
              </div>

              <div className="p-4 space-y-3 bg-slate-50/70">
                <div className="bg-white p-3 rounded-md border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t('રમેશભાઈ પટેલ', 'रमेशभाई पटेल', 'Ramesh Patel')}</p>
                    <p className="text-xs text-slate-500">{t('આજની મુદત • બિલ #104', 'आज देय • बिल #104', 'Due Today • Bill #104')}</p>
                  </div>
                  <span className="text-sm font-black text-[#15803D]">+₹8,500</span>
                </div>
                <div className="bg-white p-3 rounded-md border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t('સુરેશ ટ્રેડિંગ', 'सुरेश ट्रेडिंग', 'Suresh Trading')}</p>
                    <p className="text-xs text-slate-500">{t('રોકડ જમા • UPI', 'नकद जमा • UPI', 'Settled • UPI')}</p>
                  </div>
                  <span className="text-sm font-black text-slate-700">₹0</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="bg-white border-y border-slate-200 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 text-center">
              {t('ધંધાના હિસાબ માટે જરૂરી બધું જ', 'व्यापार के हिसाब के लिए सब कुछ', 'Everything You Need for Daily Bookkeeping')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div key={i} className="p-5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white transition-colors">
                    <div className={`w-10 h-10 rounded-lg ${f.color} flex items-center justify-center mb-3`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mb-1.5">{f.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-6 text-center">
            {t('વારંવાર પૂછાતા પ્રશ્નો (FAQ)', 'अक्सर पूछे जाने वाले प्रश्न', 'Frequently Asked Questions')}
          </h2>
          <div className="space-y-3">
            {faqs.map((item, idx) => (
              <div key={idx} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setActiveFaq(prev => (prev === idx ? null : idx))}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Ugharani Digital Khata. All rights reserved.</span>
          <nav className="flex flex-wrap items-center gap-5 font-semibold">
            <Link to="/about" className="hover:text-[#1155CC]">About</Link>
            <Link to="/contact" className="hover:text-[#1155CC]">Contact</Link>
            <Link to="/privacy" className="hover:text-[#1155CC]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#1155CC]">Terms of Service</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};
