import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CustomerEntity, PartyType } from '../../../shared/types';
import { ArrowLeft, AlertCircle } from 'lucide-react';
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
  const [partyType, setPartyType] = useState<PartyType>(customer.partyType || 'CUSTOMER');
  const [notes, setNotes] = useState(customer.notes || '');
  const [gstin, setGstin] = useState(customer.gstin || '');
  const [address, setAddress] = useState(customer.address || '');
  const [creditLimit, setCreditLimit] = useState<string>(
    customer.creditLimit && customer.creditLimit > 0 ? String(customer.creditLimit) : ''
  );
  const [validationErr, setValidationErr] = useState<string | null>(null);
  const [googleSuggestedName, setGoogleSuggestedName] = useState('');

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
    setPartyType(customer.partyType || 'CUSTOMER');
    setNotes(customer.notes || '');
    setGstin(customer.gstin || '');
    setAddress(customer.address || '');
    setCreditLimit(
      customer.creditLimit && customer.creditLimit > 0 ? String(customer.creditLimit) : ''
    );
  }, [customer]);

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
      const msg = loc(
        language,
        'ગ્રાહકનું નામ દાખલ કરવું જરૂરી છે.',
        'पार्टी का नाम दर्ज करना आवश्यक है।',
        'Party name is required.'
      );
      setValidationErr(msg);
      toast.error(msg);
      return;
    }
    if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
      const msg = loc(
        language,
        'કૃપા કરીને માન્ય 10 અંકનો મોબાઈલ નંબર દાખલ કરો.',
        'कृपया वैध 10 अंकों का मोबाइल नंबर दर्ज करें।',
        'Please enter a valid 10-digit phone number.'
      );
      setValidationErr(msg);
      toast.error(msg);
      return;
    }

    const parsedLimit = Number(creditLimit);
    const updatedCustomer: CustomerEntity = {
      ...customer,
      name: cleanName,
      partyType,
      whatsappNumber: cleanPhone,
      notes: notes.trim(),
      gstin: gstin.trim().toUpperCase() || undefined,
      address: address.trim() || undefined,
      creditLimit: !isNaN(parsedLimit) && parsedLimit > 0 ? Math.round(parsedLimit) : undefined,
    };

    onUpdate(updatedCustomer);
    toast.success(
      loc(
        language,
        `ગ્રાહક "${cleanName}" ની વિગતો અપડેટ થઈ!`,
        `पार्टी "${cleanName}" का विवरण अपडेट किया गया!`,
        `Party "${cleanName}" updated successfully!`
      )
    );
    onClose();
  };

  const modalContent = (
    <div className="fixed inset-0 z-[60] bg-[#F3F5F9] flex flex-col">
      <form
        onSubmit={handleSubmit}
        className="bg-[#F3F5F9] w-full h-[100dvh] flex flex-col overflow-hidden"
      >
        <header className="bg-[#1155CC] text-white px-2 sm:px-3.5 h-14 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-11 h-11 rounded-md hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h3 className="font-bold text-[15px] leading-tight truncate">
              {loc(language, 'પાર્ટી પ્રોફાઇલ સુધારો', 'पार्टी प्रोफ़ाइल संपादित करें', 'Party Profile & Settings')}
            </h3>
            <p className="text-[11px] text-blue-100 truncate tabular-nums">
              {customer.whatsappNumber}
            </p>
          </div>
        </header>

        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 min-h-0 space-y-3">
          {validationErr && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{validationErr}</span>
            </div>
          )}

          <div className="bg-white rounded-md border border-slate-200 p-3.5 space-y-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                {loc(language, 'પાર્ટી પ્રકાર (Book Type)', 'पार्टी प्रकार (Book Type)', 'Party Book Type')}
              </label>
              <div className="grid grid-cols-2 p-1 rounded-md bg-slate-100 border border-slate-200 gap-1">
                <button
                  type="button"
                  onClick={() => setPartyType('CUSTOMER')}
                  className={`min-h-[38px] rounded-md text-xs font-bold transition-colors ${
                    partyType !== 'SUPPLIER'
                      ? 'bg-[#1155CC] text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {loc(language, 'ગ્રાહક (Customer)', 'ग्राहक (Customer)', 'Customer')}
                </button>
                <button
                  type="button"
                  onClick={() => setPartyType('SUPPLIER')}
                  className={`min-h-[38px] rounded-md text-xs font-bold transition-colors ${
                    partyType === 'SUPPLIER'
                      ? 'bg-[#1155CC] text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {loc(language, 'વેપારી (Supplier)', 'सप्लायर (Supplier)', 'Supplier')}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'ગ્રાહક / પેઢીનું નામ *', 'पार्टी / फर्म का नाम *', 'Party / Firm Name *')}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] font-medium"
              />
              {googleSuggestedName && (
                <button
                  type="button"
                  onClick={() => setName(googleSuggestedName)}
                  className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-50 text-[#1155CC] text-xs font-semibold border border-blue-200 hover:bg-blue-100 transition-colors"
                >
                  <span>
                    {loc(language, 'સૂચિત નામ:', 'सुझाव:', 'Apply transliteration:')}{' '}
                    <strong>{googleSuggestedName}</strong>
                  </span>
                </button>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'મોબાઇલ / WhatsApp નંબર *', 'मोबाइल / WhatsApp नंबर *', 'Mobile / WhatsApp Number *')}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'GSTIN નંબર (વૈકલ્પિક)', 'GSTIN नंबर (वैकल्पिक)', 'GSTIN Number (Optional)')}
              </label>
              <input
                type="text"
                value={gstin}
                onChange={e => setGstin(e.target.value)}
                placeholder="24AACCM4321H1Z9"
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] uppercase font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'સરનામું / શહેર', 'पता / शहर', 'Address / City')}
              </label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder={loc(language, 'સુરત, ગુજરાત', 'सूरत, गुजरात', 'Surat, Gujarat')}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(
                  language,
                  'ક્રેડિટ લિમિટ ₹ (વૈકલ્પિક એલર્ટ)',
                  'क्रेडिट लिमिट ₹ (उधार सीमा अलर्ट)',
                  'Credit Limit ₹ (Over-Limit Alert)'
                )}
              </label>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={creditLimit}
                onChange={e => setCreditLimit(e.target.value)}
                placeholder={loc(language, 'દા.ત. 25000', 'उदा. 25000', 'e.g. 25000')}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {loc(
                  language,
                  'આ રકમ કરતાં વધુ ઉધાર થાય ત્યારે એલર્ટ બતાવશે.',
                  'इस राशि से अधिक उधार होने पर चेतावनी दिखेगी।',
                  'Shows a warning when party receivable exceeds this limit.'
                )}
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'નોંધ (Notes / Terms)', 'विवरण (Notes)', 'Notes / Payment Terms')}
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wide transition-colors"
          >
            {loc(language, 'સેવ કરો', 'अपडेट करें', 'Save Changes')}
          </button>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
