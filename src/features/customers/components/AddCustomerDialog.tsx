import React, { useState, useEffect } from 'react';
import { X, UserPlus, Sparkles } from 'lucide-react';
import { convertIndicText, loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface AddCustomerDialogProps {
  onAdd: (name: string, phone: string, notes: string) => void;
  onClose: () => void;
  language?: AppLanguage;
}

export const AddCustomerDialog: React.FC<AddCustomerDialogProps> = ({
  onAdd,
  onClose,
  language = 'gu',
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [googleSuggestedName, setGoogleSuggestedName] = useState('');

  // Live Google Transliteration / Translation suggestion
  useEffect(() => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) {
      setGoogleSuggestedName('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const hasLatin = /[a-zA-Z]/.test(trimmed);
        const targetLang = language === 'hi' ? 'hi' : hasLatin ? 'gu' : 'en';
        const converted = await convertIndicText(trimmed, targetLang);
        if (converted && converted.toLowerCase() !== trimmed.toLowerCase()) {
          setGoogleSuggestedName(converted);
        } else {
          setGoogleSuggestedName('');
        }
      } catch {
        setGoogleSuggestedName('');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [name, language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAdd(name, phone, notes);
    onClose();
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e1f20] rounded-3xl w-full max-w-md shadow-2xl border border-gray-200 dark:border-neutral-700 p-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-neutral-800 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserPlus size={18} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">
              {loc(language, '+ નવો ગ્રાહક ઉમેરો (Add Party)', '+ नई पार्टी जोड़ें (Add Party)', '+ Add New Party / Customer')}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              {loc(language, 'ગ્રાહકનું નામ (Customer / Firm Name) *', 'पार्टी का नाम (Customer / Firm Name) *', 'Party / Customer Name *')}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={loc(language, 'દા.ત. Prajapati / સુરેશભાઈ પટેલ', 'उदा. Prajapati / सुरेशभाई पटेल', 'e.g. Prajapati / Suresh Patel')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {googleSuggestedName && (
              <button
                type="button"
                onClick={() => setName(googleSuggestedName)}
                className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-medium border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-all"
              >
                <Sparkles size={13} className="text-blue-600 animate-pulse" />
                <span>
                  {loc(language, 'Google રૂપાંતર:', 'Google रूपांतरण:', 'Google transliteration:')}{' '}
                  <strong>{googleSuggestedName}</strong>{' '}
                  ({loc(language, 'વાપરવા ક્લિક કરો', 'लागू करने हेतु क्लिक करें', 'click to apply')})
                </span>
              </button>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              {loc(language, 'મોબાઇલ / WhatsApp નંબર *', 'मोबाइल / WhatsApp नंबर *', 'Mobile / WhatsApp Number *')}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
              {loc(language, 'નોંધ / સરનામું (Notes / City)', 'विवरण / शहर (Notes / City)', 'Notes / Address / City')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder={loc(language, 'દા.ત. સુરત ટેક્સટાઇલ માર્કેટ - દુકાન નં. 402', 'उदा. सूरत टेक्सटाइल मार्केट - दुकान नं. 402', 'e.g. Surat Textile Market - Shop #402')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-neutral-700 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition-colors"
            >
              {loc(language, 'ગ્રાહક સેવ કરો', 'पार्टी सहेजें', 'Save Party')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
