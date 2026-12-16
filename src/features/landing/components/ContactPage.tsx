import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin } from 'lucide-react';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import { PublicPageLayout } from './PublicPageLayout';

export const ContactPage: React.FC<{ language: AppLanguage }> = ({ language }) => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <PublicPageLayout
      title={loc(language, 'સંપર્ક કરો (Contact Us)', 'संपर्क करें (Contact Us)', 'Contact Us')}
      language={language}
    >
      <p>
        {loc(
          language,
          'જો તમને ઉઘરાણી એપ, એકાઉન્ટ સપોર્ટ અથવા બિઝનેસ પ્લાન વિશે કોઈ પ્રશ્ન હોય, તો નીચેના ફોર્મ દ્વારા અથવા ઇમેઇલ પર અમારો સંપર્ક કરો.',
          'यदि आपको उघराणी ऐप, अकाउंट सपोर्ट या बिजनेस प्लान के बारे में कोई प्रश्न है, तो नीचे दिए गए फॉर्म या ईमेल के माध्यम से संपर्क करें।',
          'Have questions about Ugharani, account support, or business features? Reach out to our team below.'
        )}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <Mail className="w-5 h-5 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Support Email</p>
            <p className="text-sm font-bold text-slate-900">support@ugharani.in</p>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Location</p>
            <p className="text-sm font-bold text-slate-900">Surat, Gujarat, India</p>
          </div>
        </div>
      </div>

      {submitted ? (
        <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <p className="font-semibold">
            {loc(language, 'તમારો સંદેશ મોકલાઈ ગયો છે. અમારી ટીમ ટૂંક સમયમાં સંપર્ક કરશે.', 'आपका संदेश भेज दिया गया है। हमारी टीम जल्द ही संपर्क करेगी।', 'Thank you! Your message has been received. We will reply shortly.')}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Message *</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition-colors"
          >
            {loc(language, 'સંદેશ મોકલો', 'संदेश भेजें', 'Send Message')}
          </button>
        </form>
      )}
    </PublicPageLayout>
  );
};
