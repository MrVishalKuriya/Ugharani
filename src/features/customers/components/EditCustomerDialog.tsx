import React, { useState, useEffect } from 'react';
import { CustomerEntity } from '../../../shared/types';
import { X, UserCheck, AlertCircle, Sparkles } from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';
import { convertIndicText, loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface EditCustomerDialogProps {
  isOpen: boolean;
  customer: CustomerEntity;
  onUpdate: (updated: CustomerEntity) => void;
  onClose: () => void;
  language?: AppLanguage;
}

export const EditCustomerDialog: React.FC<EditCustomerDialogProps> = ({
  isOpen,
  customer,
  onUpdate,
  onClose,
  language = 'gu',
}) => {
  const toast = useToast();
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.whatsappNumber);
  const [notes, setNotes] = useState(customer.notes || '');
  const [gstin, setGstin] = useState(customer.gstin || '');
  const [address, setAddress] = useState(customer.address || '');
  const [validationErr, setValidationErr] = useState<string | null>(null);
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

  useEffect(() => {
    setName(customer.name);
    setPhone(customer.whatsappNumber);
    setNotes(customer.notes || '');
    setGstin(customer.gstin || '');
    setAddress(customer.address || '');
  }, [customer]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      const msg = loc(language, 'ગ્રાહકનું નામ દાખલ કરવું જરૂરી છે.', 'पार्टी का नाम दर्ज करना आवश्यक है।', 'Party name is required.');
      setValidationErr(msg);
      toast.error(msg);
      return;
    }
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      const msg = loc(language, 'કૃપા કરીને માન્ય 10 અંકનો મોબાઈલ નંબર દાખલ કરો.', 'कृपया वैध 10 अंकों का मोबाइल नंबर दर्ज करें।', 'Please enter a valid 10-digit phone number.');
      setValidationErr(msg);
      toast.error(msg);
      return;
    }

    const updatedCustomer: CustomerEntity = {
      ...customer,
      name: cleanName,
      whatsappNumber: cleanPhone,
      notes: notes.trim(),
      gstin: gstin.trim().toUpperCase() || undefined,
      address: address.trim() || undefined,
    };

    onUpdate(updatedCustomer);
    toast.success(loc(language, `ગ્રાહક "${cleanName}" ની વિગતો અપડેટ થઈ!`, `पार्टी "${cleanName}" का विवरण अपडेट किया गया!`, `Party "${cleanName}" updated successfully!`));
    onClose();
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 p-6 overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserCheck size={18} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {loc(language, 'પાર્ટી વિગત સુધારો (Edit Customer)', 'पार्टी विवरण संपादित करें (Edit Party)', 'Edit Customer / Party Details')}
              </h3>
              <p className="text-xs text-slate-400">ID: {customer.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {validationErr && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{validationErr}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'ગ્રાહક / પેઢીનું નામ (Party Name) *', 'पार्टी / फर्म का नाम (Party Name) *', 'Party / Firm Name *')}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
            {googleSuggestedName && (
              <button
                type="button"
                onClick={() => setName(googleSuggestedName)}
                className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200 hover:bg-blue-100 transition-all"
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
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'મોબાઇલ / WhatsApp નંબર *', 'मोबाइल / WhatsApp नंबर *', 'Mobile / WhatsApp Number *')}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'GSTIN નંબર (વૈકલ્પિક)', 'GSTIN नंबर (वैकल्पिक)', 'GSTIN Number (Optional)')}
            </label>
            <input
              type="text"
              value={gstin}
              onChange={e => setGstin(e.target.value)}
              placeholder="24AACCM4321H1Z9"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'સરનામું / શહેર (Address)', 'पता / शहर (Address)', 'Address / City')}
            </label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder={loc(language, 'સુરત, ગુજરાત', 'सूरत, गुजरात', 'Surat, Gujarat')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'નોંધ (Notes / Terms)', 'विवरण (Notes / Terms)', 'Notes / Payment Terms')}
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
            >
              {loc(language, 'વિગતો અપડેટ કરો', 'विवरण अपडेट करें', 'Update Details')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
