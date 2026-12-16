import React, { useEffect, useState } from 'react';
import { Megaphone, ExternalLink, Sparkles, X, ShieldCheck } from 'lucide-react';
import { loc, AppLanguage } from '../utils/localeStrings';

interface GoogleAdsBannerProps {
  language?: AppLanguage;
  isPro?: boolean;
  adSlot?: string;
  className?: string;
}

export const GoogleAdBanner: React.FC<GoogleAdsBannerProps> = ({
  language = 'gu',
  isPro = false,
  adSlot = '7930273665',
  className = '',
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);

  // Pro users never see ads
  if (isPro || isDismissed) return null;

  const publisherId = 'ca-pub-7930273665627949';

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        // Push to adsbygoogle queue
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        setAdLoaded(true);
      }
    } catch (err) {
      console.warn('Google AdSense initialization notice:', err);
    }
  }, []);

  return (
    <div
      className={`relative bg-gradient-to-r from-blue-50/95 via-indigo-50/80 to-slate-50 border border-blue-200/90 rounded-xl p-3 sm:p-3.5 shadow-xs my-2.5 group ${className}`}
    >
      {/* Header with Google Ads Badge & Dismiss */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-2xs">
            <Megaphone className="w-3 h-3" />
            <span>Google Ads</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500 bg-white/80 px-1.5 py-0.5 rounded border border-slate-200">
            {publisherId}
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

      {/* Official Google AdSense Ins Banner Container */}
      <div className="bg-white rounded-lg border border-blue-100 p-2 sm:p-3 shadow-2xs overflow-hidden text-center min-h-[90px] flex flex-col items-center justify-center">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: '80px' }}
          data-ad-client={publisherId}
          data-ad-slot={adSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />

        {/* High-Converting Sponsored Partner Promotion fallback / active display unit */}
        <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left pt-1">
          <div className="space-y-0.5 flex-1">
            <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs sm:text-sm">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                {loc(
                  language,
                  '₹૫,૦૦,૦૦૦ સુધીની બિઝનેસ લોન — ૫ મિનિટમાં મંજૂર!',
                  '₹5,00,000 तक का बिजनेस लोन — 5 मिनट में स्वीकृत!',
                  'Instant Business Loan up to ₹5,00,000 — 5 Min Approval!'
                )}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              {loc(
                language,
                'શૂન્ય કાગળની કાર્યવાહી સાથે તમારી દુકાન માટે કાર્યશીલ મૂડી મેળવો.',
                'शून्य कागजी कार्रवाई के साथ अपनी दुकान के लिए कार्यशील पूंजी प्राप्त करें.',
                'Get instant working capital for your shop with zero paperwork.'
              )}
            </p>
          </div>

          <a
            href="https://ads.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all w-full sm:w-auto shrink-0"
          >
            <span>{loc(language, 'હમણાં અરજી કરો', 'अभी आवेदन करें', 'Apply Now')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
