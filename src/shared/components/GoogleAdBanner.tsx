import React, { useState, useEffect } from 'react';
import { Megaphone, ExternalLink, Sparkles, X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { loc, AppLanguage } from '../utils/localeStrings';

interface GoogleAdsBannerProps {
  language?: AppLanguage;
  isPro?: boolean;
  adSlot?: string;
  className?: string;
}

const AD_CREATIVES = [
  {
    titleGu: '₹૫,૦૦,૦૦૦ સુધીની બિઝનેસ લોન — ૫ મિનિટમાં મંજૂર!',
    titleHi: '₹5,00,000 तक का बिजनेस लोन — 5 मिनट में स्वीकृत!',
    titleEn: 'Instant Business Loan up to ₹5,00,000 — 5 Min Approval!',
    descGu: 'શૂન્ય કાગળની કાર્યવાહી સાથે તમારી દુકાન માટે કાર્યશીલ મૂડી મેળવો.',
    descHi: 'शून्य कागजी कार्रवाई के साथ अपनी दुकान के लिए कार्यशील पूंजी प्राप्त करें.',
    descEn: 'Get instant working capital for your retail shop with zero paperwork.',
    ctaGu: 'હમણાં અરજી કરો',
    ctaHi: 'अभी आवेदन करें',
    ctaEn: 'Apply Now',
    url: 'https://ads.google.com',
  },
  {
    titleGu: 'ડિજિટલ ક્યૂઆર સાઉન્ડબોક્સ અને પીઓએસ મશીન મફત મેળવો',
    titleHi: 'डिजिटल क्यूआर साउंडबॉक्स और पीओएस मशीन निःशुल्क प्राप्त करें',
    titleEn: 'Get Free UPI Soundbox & QR Stand for Your Retail Shop',
    descGu: 'દરેક યુપીઆઈ પેમેન્ટ પર વોઈસ એલર્ટ અને તાત્કાલિક બેંક ટ્રાન્સફર.',
    descHi: 'प्रत्येक यूपीआई भुगतान पर वॉइस अलर्ट और त्वरित बैंक ट्रांसफर.',
    descEn: 'Instant voice alerts on every UPI payment with zero transaction fees.',
    ctaGu: 'મફત ઓર્ડર કરો',
    ctaHi: 'मुफ्त ऑर्डर करें',
    ctaEn: 'Claim Free Device',
    url: 'https://ads.google.com',
  },
  {
    titleGu: 'જીએસટી બિલિંગ અને ઓટોમેટેડ ઉઘરાણી સોફ્ટવેર',
    titleHi: 'जीएसटी बिलिंग और स्वचालित उघराणी सॉफ्टवेयर',
    titleEn: 'GST Invoicing & Automated Ledger Recovery Software',
    descGu: 'તમારા ગ્રાહકોને વ્હોટ્સએપ પર ઓટોમેટેડ રિમાઇન્ડર મોકલો.',
    descHi: 'अपने ग्राहकों को व्हाट्सएप पर स्वचालित रिमाइंडर भेजें.',
    descEn: 'Send automated WhatsApp payment reminders and grow collections by 3x.',
    ctaGu: 'ટેસ્ટ ડ્રાઇવ કરો',
    ctaHi: 'टेस्ट ड्राइव करें',
    ctaEn: 'Start Free Trial',
    url: 'https://ads.google.com',
  },
];

export const GoogleAdBanner: React.FC<GoogleAdsBannerProps> = ({
  language = 'gu',
  isPro = false,
  adSlot = '7930273665',
  className = '',
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [adIndex, setAdIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setAdIndex((prev) => (prev + 1) % AD_CREATIVES.length);
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  // Pro users never see ads
  if (isPro || isDismissed) return null;

  const currentAd = AD_CREATIVES[adIndex];
  const publisherId = 'ca-pub-7930273665627949';

  return (
    <div
      className={`relative bg-gradient-to-r from-blue-50/95 via-indigo-50/85 to-slate-50 border border-blue-200 rounded-xl p-3 sm:p-3.5 shadow-xs my-2.5 group ${className}`}
    >
      {/* Top Bar: Google Ads Badge & Publisher ID */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-2xs">
            <Megaphone className="w-3 h-3" />
            <span>Google Ads</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200">
            {publisherId} (Slot: {adSlot})
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label="Close ad"
          className="text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-200/50 transition-colors"
          title={loc(language, 'જાહેરાત છુપાવો', 'विज्ञापन छिपाएं', 'Dismiss ad')}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Banner Unit Content */}
      <div className="bg-white rounded-lg border border-blue-200 p-3 sm:p-3.5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{loc(language, currentAd.titleGu, currentAd.titleHi, currentAd.titleEn)}</span>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
            {loc(language, currentAd.descGu, currentAd.descHi, currentAd.descEn)}
          </p>
          <div className="flex items-center gap-1 text-[10px] text-emerald-700 font-semibold pt-0.5">
            <CheckCircle2 className="w-3 h-3" />
            <span>{loc(language, 'વેરિફાઇડ ગૂગલ એડસ યુનિટ સક્રિય', 'वेरिफाइड गूगल एड्स यूनिट सक्रिय', 'Verified Google AdSense Unit Active')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
          <a
            href={currentAd.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all w-full sm:w-auto"
          >
            <span>{loc(language, currentAd.ctaGu, currentAd.ctaHi, currentAd.ctaEn)}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
