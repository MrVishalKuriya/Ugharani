import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, UserPlus, Sparkles, Contact, Upload, CheckCircle2 } from 'lucide-react';
import { convertIndicText, loc, AppLanguage } from '../../../shared/utils/localeStrings';
import {
  extractNameAndPhoneFromPaste,
  normalizeIndianPhone,
  pickNativePhoneContacts,
} from '../../../shared/utils/contactImporter';
import {
  MatchedUserProfile,
  fetchProfilesByPhones,
  normalizePhoneLast10,
} from '../../../shared/lib/userNotificationService';

import { PartyType } from '../../../shared/types';

interface AddCustomerDialogProps {
  onAdd: (name: string, phone: string, notes: string, partyType?: PartyType) => void;
  onClose: () => void;
  onOpenContactImport?: () => void;
  initialName?: string;
  initialPhone?: string;
  initialPartyType?: PartyType;
  language?: AppLanguage;
}

export const AddCustomerDialog: React.FC<AddCustomerDialogProps> = ({
  onAdd,
  onClose,
  onOpenContactImport,
  initialName = '',
  initialPhone = '',
  initialPartyType = 'CUSTOMER',
  language = 'gu',
}) => {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [notes, setNotes] = useState('');
  const [partyType, setPartyType] = useState<PartyType>(initialPartyType);
  const [googleSuggestedName, setGoogleSuggestedName] = useState('');
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<MatchedUserProfile | null>(null);

  // Auto-lookup Ugharani profile when user types a 10-digit mobile number
  useEffect(() => {
    const key = normalizePhoneLast10(phone);
    if (!key) {
      setMatchedProfile(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      fetchProfilesByPhones([key]).then(map => {
        if (cancelled) return;
        const found = map.get(key) || null;
        setMatchedProfile(found);
        if (found) {
          setName(prev => (prev.trim() ? prev : found.displayName || found.businessName || ''));
        }
      });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phone]);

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
    onAdd(name.trim(), normalizeIndianPhone(phone), notes.trim(), partyType);
    onClose();
  };

  // 1-Click pick single contact from Android Phonebook
  const handlePickPhoneContact = async () => {
    setIsPicking(true);
    setPickerNotice(null);
    const result = await pickNativePhoneContacts(false);
    setIsPicking(false);

    if (result.contacts.length > 0) {
      const picked = result.contacts[0];
      if (picked.name && picked.phone) {
        // True 1-click add if both name and phone exist
        onAdd(picked.name, picked.phone, picked.notes || '', partyType);
        onClose();
        return;
      }
      setName(picked.name || '');
      setPhone(picked.phone || '');
      setPickerNotice(
        picked.phone
          ? loc(
              language,
              'કોન્ટેક્ટ વિગતો ભરાઈ ગઈ છે — સેવ કરો પર ક્લિક કરો.',
              'कॉन्टैक्ट विवरण भर दिया गया है — सहेजें पर क्लिक करें।',
              'Contact filled — tap Save Party.'
            )
          : loc(
              language,
              'આ કોન્ટેક્ટમાં ફોન નંબર મળ્યો નથી — કૃપા કરીને નંબર જાતે લખો.',
              'इस कॉन्टैक्ट में फ़ोन नंबर नहीं मिला — कृपया नंबर दर्ज करें।',
              'No phone number found in this contact — please enter it manually.'
            )
      );
      return;
    }

    if (result.errorCode === 'UNSUPPORTED' || result.errorCode === 'IFRAME_BLOCKED') {
      if (onOpenContactImport) {
        onClose();
        onOpenContactImport();
        return;
      }
      setPickerNotice(
        loc(
          language,
          'Android Chrome માં સીધા ફોન કોન્ટેક્ટ ખુલશે. અહીં "નામ 9876543210" પેસ્ટ કરો તો આપમેળે અલગ થઈ જશે.',
          'Android Chrome में सीधे फ़ोन कॉन्टैक्ट खुलेंगे। यहाँ "नाम 9876543210" पेस्ट करें, नाम और नंबर अपने आप भर जाएंगे।',
          'Direct phonebook works on Android Chrome. Tip: paste "Name 9876543210" into the Name box to auto-fill both fields!'
        )
      );
    }
  };

  // Smart paste detection on Name field (e.g. "Ramesh Patel 9825012345")
  const handleNamePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    const extracted = extractNameAndPhoneFromPaste(pasted);
    if (extracted && extracted.phone) {
      e.preventDefault();
      if (extracted.name) setName(extracted.name);
      setPhone(extracted.phone);
      setPickerNotice(
        loc(
          language,
          'પેસ્ટમાંથી નામ અને નંબર આપમેળે ભરાઈ ગયા!',
          'पेस्ट से नाम और नंबर अपने आप भर गए!',
          'Auto-filled name and phone from clipboard!'
        )
      );
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const modalContent = (
    <div className="fixed inset-0 z-[60] bg-[#F3F5F9] flex flex-col">
      <div className="bg-white w-full h-[100dvh] overflow-hidden flex flex-col">
        {/* Khatabook Blue Header */}
        <div className="bg-[#1155CC] text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-white/15 flex items-center justify-center">
              <UserPlus size={18} />
            </div>
            <h3 className="font-bold text-sm sm:text-base">
              {loc(
                language,
                'નવો ગ્રાહક ઉમેરો (Add Party)',
                'नई पार्टी जोड़ें (Add Party)',
                'Add New Party / Customer'
              )}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-md hover:bg-white/15 text-white/90 flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* 1-Click Phone Contact Picker Strip */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePickPhoneContact}
              disabled={isPicking}
              className="flex-1 min-h-[42px] px-3 py-2 bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Contact size={15} className="shrink-0" />
              <span className="truncate">
                {isPicking
                  ? loc(language, 'ખૂલી રહ્યું છે...', 'खुल रहा है...', 'Opening...')
                  : loc(
                      language,
                      'ફોન કોન્ટેક્ટ (1-Click Add)',
                      'फ़ोन कॉन्टैक्ट (1-Click Add)',
                      'Phone Contacts (1-Click Add)'
                    )}
              </span>
            </button>

            {onOpenContactImport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContactImport();
                }}
                className="min-h-[42px] px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Upload size={14} />
                <span>{loc(language, 'બલ્ક / .vcf', 'बल्क / .vcf', 'Bulk / .vcf')}</span>
              </button>
            )}
          </div>

          {/* Matched Ugharani Profile Preview (auto-fetched by phone number) */}
          {matchedProfile && (
            <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={
                    matchedProfile.photoUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      matchedProfile.displayName
                    )}&background=1155cc&color=ffffff`
                  }
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  alt={matchedProfile.displayName}
                  className="w-9 h-9 rounded-full object-cover border border-blue-200 shrink-0 bg-white"
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 truncate flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                    <span className="truncate">{matchedProfile.displayName}</span>
                  </p>
                  <p className="text-[11px] text-blue-700 truncate">
                    {matchedProfile.businessName ||
                      loc(language, 'ઉઘરાણી રજીસ્ટર્ડ યુઝર', 'उघराणी रजिस्टर्ड यूज़र', 'Registered Ugharani user')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setName(matchedProfile.displayName || matchedProfile.businessName || '')}
                className="px-2 py-1 rounded bg-white hover:bg-blue-100 border border-blue-200 text-[#1155CC] text-[10px] font-bold shrink-0"
              >
                {loc(language, 'નામ વાપરો', 'नाम लें', 'Use Name')}
              </button>
            </div>
          )}

          {pickerNotice && (
            <div className="px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              <span>{pickerNotice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Khatabook Party Type Switcher: Customer vs Supplier */}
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

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {loc(
                  language,
                  'ગ્રાહકનું નામ (Party Name) *',
                  'पार्टी का नाम (Party Name) *',
                  'Party / Customer Name *'
                )}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                onPaste={handleNamePaste}
                placeholder={loc(
                  language,
                  'દા.ત. સુરેશભાઈ પટેલ (અથવા નામ + નંબર પેસ્ટ કરો)',
                  'उदा. सुरेशभाई पटेल (या नाम + नंबर पेस्ट करें)',
                  'e.g. Suresh Patel (or paste Name + Phone)'
                )}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {googleSuggestedName && (
                <button
                  type="button"
                  onClick={() => setName(googleSuggestedName)}
                  className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-[#1155CC] text-xs font-medium border border-blue-200 hover:bg-blue-100 transition-colors"
                >
                  <Sparkles size={13} className="text-[#1155CC] shrink-0" />
                  <span>
                    {loc(language, 'Google રૂપાંતર:', 'Google रूपांतरण:', 'Transliterate:')}{' '}
                    <strong>{googleSuggestedName}</strong>
                  </span>
                </button>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {loc(
                  language,
                  'મોબાઇલ / WhatsApp નંબર *',
                  'मोबाइल / WhatsApp नंबर *',
                  'Mobile / WhatsApp Number *'
                )}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {loc(
                  language,
                  'નોંધ / સરનામું (Notes / City)',
                  'विवरण / शहर (Notes / City)',
                  'Notes / Address / City'
                )}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={loc(
                  language,
                  'દા.ત. સુરત ટેક્સટાઇલ માર્કેટ - દુકાન નં. 402',
                  'उदा. सूरत टेक्सटाइल मार्केट - दुकान नं. 402',
                  'e.g. Surat Textile Market - Shop #402'
                )}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] py-2.5 rounded-md border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[44px] py-2.5 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-sm font-bold shadow-xs transition-colors"
              >
                {loc(language, 'ગ્રાહક સેવ કરો', 'पार्टी सहेजें', 'Save Party')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
