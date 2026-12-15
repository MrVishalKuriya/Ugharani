import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  X,
  Contact,
  Upload,
  Search,
  Check,
  UserPlus,
  ClipboardPaste,
  Smartphone,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Trash2,
  PhoneCall,
} from 'lucide-react';
import { CustomerEntity } from '../../../shared/types';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import {
  ImportedContact,
  clearCachedPhonebook,
  getPhoneCompareKey,
  groupContactsAlphabetically,
  isAndroidDevice,
  isNativeContactPickerSupported,
  isTopLevelWindow,
  loadCachedPhonebook,
  mergeIntoCachedPhonebook,
  parseContactsCsv,
  parseQuickPasteContacts,
  parseVCardText,
  pickNativePhoneContacts,
  setContactsPermissionFlag,
} from '../../../shared/utils/contactImporter';

interface ContactImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  existingCustomers: CustomerEntity[];
  onAddCustomer: (name: string, phone: string, notes?: string) => CustomerEntity;
  onOpenCustomerDetail?: (customer: CustomerEntity) => void;
  onOpenManualAdd?: (prefill?: { name?: string; phone?: string }) => void;
  initialNotice?: { type: 'success' | 'info' | 'warning'; text: string } | null;
  initialIframeBlocked?: boolean;
  language: AppLanguage;
}

export const ContactImportModal: React.FC<ContactImportModalProps> = ({
  isOpen,
  onClose,
  userId,
  existingCustomers,
  onAddCustomer,
  onOpenCustomerDetail,
  onOpenManualAdd,
  initialNotice = null,
  initialIframeBlocked = false,
  language,
}) => {
  const [contacts, setContacts] = useState<ImportedContact[]>(() =>
    loadCachedPhonebook(userId)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [isPickingNative, setIsPickingNative] = useState(false);
  const [showIframeHint, setShowIframeHint] = useState(initialIframeBlocked);
  const [notice, setNotice] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(initialNotice);
  const [lastAddedCustomer, setLastAddedCustomer] = useState<CustomerEntity | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const inTopLevel = useMemo(() => isTopLevelWindow(), []);
  const onAndroid = useMemo(() => isAndroidDevice(), []);
  const nativeSupported = useMemo(() => isNativeContactPickerSupported(), []);

  useEffect(() => {
    if (isOpen) {
      setContacts(loadCachedPhonebook(userId));
      setNotice(initialNotice);
      setShowIframeHint(initialIframeBlocked || (!inTopLevel && (onAndroid || nativeSupported)));
      setLastAddedCustomer(null);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
    }
  }, [isOpen, userId, initialNotice, initialIframeBlocked, inTopLevel, onAndroid, nativeSupported]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const existingCustomerMap = useMemo(() => {
    const byPhone = new Map<string, CustomerEntity>();
    const byName = new Map<string, CustomerEntity>();
    existingCustomers.forEach((c) => {
      const pKey = getPhoneCompareKey(c.whatsappNumber);
      if (pKey) byPhone.set(pKey, c);
      if (c.name) byName.set(c.name.trim().toLowerCase(), c);
    });
    return { byPhone, byName };
  }, [existingCustomers]);

  const findExistingCustomer = (contact: ImportedContact): CustomerEntity | undefined => {
    if (contact.normalizedPhone) {
      const match = existingCustomerMap.byPhone.get(contact.normalizedPhone);
      if (match) return match;
    }
    return existingCustomerMap.byName.get(contact.name.trim().toLowerCase());
  };

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    const qDigits = q.replace(/\D/g, '');
    return contacts.filter((c) => {
      if (c.name.toLowerCase().includes(q)) return true;
      if (c.phone.toLowerCase().includes(q)) return true;
      if (qDigits && c.normalizedPhone.includes(qDigits)) return true;
      if ((c.notes || '').toLowerCase().includes(q)) return true;
      return false;
    });
  }, [contacts, searchQuery]);

  const groupedContacts = useMemo(
    () => groupContactsAlphabetically(filteredContacts),
    [filteredContacts]
  );

  const remainingToAdd = useMemo(
    () => filteredContacts.filter((c) => !findExistingCustomer(c)),
    [filteredContacts, existingCustomerMap]
  );

  if (!isOpen) return null;

  // Directly open the device's default Phone Contacts app (Web Contact Picker API)
  const handleOpenDefaultPhoneContacts = async () => {
    setNotice(null);
    setIsPickingNative(true);
    const result = await pickNativePhoneContacts(true);
    setIsPickingNative(false);

    if (result.contacts.length > 0) {
      setContactsPermissionFlag(userId, true);
      const updatedCache = mergeIntoCachedPhonebook(userId, result.contacts);
      setContacts(updatedCache);

      // Add newly selected contacts immediately to Khata in 1 click!
      let addedCount = 0;
      let latestCustomer: CustomerEntity | null = null;
      result.contacts.forEach((c) => {
        const existing = findExistingCustomer(c);
        if (!existing) {
          latestCustomer = onAddCustomer(c.name, c.phone, c.notes || '');
          addedCount++;
        } else if (result.contacts.length === 1) {
          latestCustomer = existing;
        }
      });

      // If user picked exactly 1 contact from their default Phone Contacts, jump straight into their Khata like Khatabook!
      if (result.contacts.length === 1 && latestCustomer && onOpenCustomerDetail) {
        onClose();
        onOpenCustomerDetail(latestCustomer);
        return;
      }

      if (latestCustomer) setLastAddedCustomer(latestCustomer);
      setNotice({
        type: 'success',
        text: loc(
          language,
          `ડિફોલ્ટ ફોન કોન્ટેક્ટમાંથી ${addedCount} નવા ગ્રાહકો ઉમેરાયા અને ${result.contacts.length} કોન્ટેક્ટ સેવ થયા!`,
          `डिफ़ॉल्ट फ़ोन कॉन्टैक्ट से ${addedCount} नई पार्टियां जोड़ी गईं और ${result.contacts.length} कॉन्टैक्ट सेव हुए!`,
          `Added ${addedCount} new ${addedCount === 1 ? 'party' : 'parties'} from your Phone Contacts & saved ${result.contacts.length} to directory!`
        ),
      });
      return;
    }

    if (result.errorCode === 'CANCELLED') return;

    if (result.errorCode === 'IFRAME_BLOCKED') {
      setShowIframeHint(true);
      setNotice({
        type: 'info',
        text: loc(
          language,
          'આ પ્રિવ્યૂ ફ્રેમની અંદર બ્રાઉઝર ફોનની ડિફોલ્ટ Contacts એપને બ્લોક કરે છે. નીચે "બ્રાઉઝરમાં ખોલો (Default Phone Contacts)" પર ટેપ કરો — સીધી ફોનની Contacts એપ ખુલશે!',
          'प्रीव्यू फ़्रेम के अंदर ब्राउज़र फ़ोन के डिफ़ॉल्ट Contacts ऐप को ब्लॉक करता है। नीचे "ब्राउज़र में खोलें" पर टैप करें — सीधा फ़ोन का डिफ़ॉल्ट Contacts ऐप खुलेगा!',
          'Android Chrome blocks the default Phone Contacts app inside embedded preview frames. Tap "Open in Phone Browser" below to open your default Phone Contacts directly!'
        ),
      });
      return;
    }

    if (result.errorCode === 'PERMISSION_DENIED') {
      setNotice({
        type: 'warning',
        text: loc(
          language,
          'ફોન કોન્ટેક્ટની પરવાનગી રદ થઈ. ફરી પ્રયાસ કરો અથવા નીચે .vcf ફાઇલથી ફોનબુક લોડ કરો.',
          'फ़ोन कॉन्टैक्ट अनुमति रद्द हुई। पुनः प्रयास करें या नीचे .vcf फ़ाइल से फ़ोनबुक लोड करें।',
          'Phone Contacts permission was dismissed. Try again or load your phonebook via .vcf below.'
        ),
      });
      return;
    }

    // Desktop / Windows browser (navigator.contacts not built into desktop Chrome)
    setNotice({
      type: 'info',
      text: loc(
        language,
        'આ ઉપકરણ (Windows/Desktop) પર ડિફોલ્ટ ફોન કોન્ટેક્ટ પિકર ઉપલબ્ધ નથી — Android ફોન પર સીધી Phone Contacts એપ ખુલશે. અહીં ".vcf ફાઇલ અપલોડ" કરો અથવા "નામ-નંબર પેસ્ટ" કરો.',
        'इस डिवाइस (Windows/Desktop) पर डिफ़ॉल्ट फ़ोन कॉन्टैक्ट पिकर उपलब्ध नहीं है — Android फ़ोन पर सीधा Phone Contacts ऐप खुलेगा। यहाँ ".vcf फ़ाइल अपलोड" या "पेस्ट" करें।',
        'Default Phone Contacts opens directly on Android Chrome. On Windows/Desktop, upload your phonebook .vcf/.csv file below once to keep all contacts searchable here.'
      ),
    });
  };

  // Upload .vcf / .csv exported from Default Phone Contacts
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const parsed = isCsv ? parseContactsCsv(text) : parseVCardText(text);

      if (parsed.length === 0) {
        setNotice({
          type: 'warning',
          text: loc(
            language,
            'આ ફાઇલમાં કોઈ માન્ય કોન્ટેક્ટ નંબર મળ્યા નથી.',
            'इस फ़ाइल में कोई मान्य कॉन्टैक्ट नंबर नहीं मिला।',
            'No valid contacts found in this file.'
          ),
        });
      } else {
        setContactsPermissionFlag(userId, true);
        const updatedCache = mergeIntoCachedPhonebook(userId, parsed);
        setContacts(updatedCache);
        setNotice({
          type: 'success',
          text: loc(
            language,
            `${parsed.length} ફોન કોન્ટેક્ટ લોડ થયા — હવે કોઈપણ નામ પર 1-Click થી ખાતામાં ઉમેરો!`,
            `${parsed.length} फ़ोन कॉन्टैक्ट लोड हुए — अब किसी भी नाम पर 1-Click से खाते में जोड़ें!`,
            `Loaded ${parsed.length} phone contacts — tap any row to add to Khata in 1 click!`
          ),
        });
      }
    } catch {
      setNotice({
        type: 'warning',
        text: loc(
          language,
          'ફાઇલ વાંચવામાં ભૂલ આવી.',
          'फ़ाइल पढ़ने में त्रुटि हुई।',
          'Could not read the selected file.'
        ),
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleParsePaste = () => {
    const parsed = parseQuickPasteContacts(pasteText);
    if (parsed.length === 0) return;
    setContactsPermissionFlag(userId, true);
    const updatedCache = mergeIntoCachedPhonebook(userId, parsed);
    setContacts(updatedCache);
    setPasteText('');
    setShowPasteArea(false);
    setNotice({
      type: 'success',
      text: loc(
        language,
        `${parsed.length} કોન્ટેક્ટ યાદીમાં ઉમેરાયા — 1-Click થી ખાતામાં ઉમેરો.`,
        `${parsed.length} कॉन्टैक्ट सूची में जोड़े गए — 1-Click से खाते में जोड़ें।`,
        `Loaded ${parsed.length} contact${parsed.length === 1 ? '' : 's'} — tap any row to add to Khata.`
      ),
    });
  };

  // True 1-Tap Contact Add (Khatabook UX: adds immediately & offers Open Khata)
  const handleTapContactRow = (contact: ImportedContact) => {
    const existing = findExistingCustomer(contact);
    if (existing) {
      if (onOpenCustomerDetail) {
        onClose();
        onOpenCustomerDetail(existing);
      }
      return;
    }

    const created = onAddCustomer(contact.name, contact.phone, contact.notes || '');
    setLastAddedCustomer(created);
  };

  const handleAddAllRemaining = () => {
    if (remainingToAdd.length === 0) return;
    let latest: CustomerEntity | null = null;
    remainingToAdd.forEach((c) => {
      latest = onAddCustomer(c.name, c.phone, c.notes || '');
    });
    if (latest) setLastAddedCustomer(latest);
    setNotice({
      type: 'success',
      text: loc(
        language,
        `${remainingToAdd.length} ગ્રાહકો એક જ ક્લિકમાં ખાતામાં ઉમેરાયા!`,
        `${remainingToAdd.length} पार्टियां एक ही क्लिक में खाते में जोड़ी गईं!`,
        `Added ${remainingToAdd.length} contacts to your Khata in 1 click!`
      ),
    });
  };

  const handleManualAddFromSearch = () => {
    const q = searchQuery.trim();
    const digitsOnly = q.replace(/[\s+\-()]/g, '');
    const isPhone = digitsOnly.length >= 6 && /^\d+$/.test(digitsOnly);
    onClose();
    onOpenManualAdd?.(isPhone ? { phone: q } : q ? { name: q } : undefined);
  };

  const handleClearPhonebookCache = () => {
    clearCachedPhonebook(userId);
    setContacts([]);
    setNotice(null);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white w-full h-[96vh] sm:h-[86vh] sm:max-w-lg flex flex-col rounded-t-lg sm:rounded-lg shadow-2xl border border-slate-200 overflow-hidden">
        {/* 1. Khatabook Blue Header */}
        <div className="bg-[#1155CC] text-white px-3.5 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-9 h-9 rounded-md hover:bg-white/15 flex items-center justify-center text-white shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base leading-tight truncate">
                {loc(
                  language,
                  'ફોન કોન્ટેક્ટમાંથી ગ્રાહક ઉમેરો',
                  'फ़ोन कॉन्टैक्ट से पार्टी जोड़ें',
                  'Add Party from Phone Contacts'
                )}
              </h3>
              <p className="text-[11px] text-blue-100 truncate mt-0.5 tabular-nums">
                {contacts.length > 0
                  ? loc(
                      language,
                      `${contacts.length} ફોન કોન્ટેક્ટ તૈયાર`,
                      `${contacts.length} फ़ोन कॉन्टैक्ट तैयार`,
                      `${contacts.length} Phone Contacts ready`
                    )
                  : loc(
                      language,
                      'તમારી ડિફોલ્ટ Phone Contacts એપમાંથી 1-Click ઉમેરો',
                      'अपने डिफ़ॉल्ट Phone Contacts ऐप से 1-Click जोड़ें',
                      'Use Default Phone Contacts in 1 Tap'
                    )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-md hover:bg-white/15 flex items-center justify-center text-white/90 shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Sticky Khatabook Search Bar */}
        <div className="px-3.5 py-2.5 bg-white border-b border-slate-200 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={loc(
                language,
                'ગ્રાહકનું નામ અથવા મોબાઈલ નંબર શોધો...',
                'पार्टी का नाम या मोबाइल नंबर खोजें...',
                'Search contact name or mobile number...'
              )}
              className="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="w-7 h-7 rounded-md hover:bg-slate-200 text-slate-500 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 3. Pinned Khatabook "+ Add New Party" Direct Row */}
        {onOpenManualAdd && (
          <button
            type="button"
            onClick={handleManualAddFromSearch}
            className="w-full px-4 py-3 bg-blue-50/70 hover:bg-blue-50 border-b border-blue-100 flex items-center justify-between gap-3 text-left shrink-0 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-md bg-[#1155CC] text-white flex items-center justify-center shrink-0">
                <UserPlus className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1155CC] truncate">
                  {searchQuery.trim()
                    ? loc(
                        language,
                        `+ "${searchQuery.trim()}" ને નવા ગ્રાહક તરીકે ઉમેરો`,
                        `+ "${searchQuery.trim()}" को नई पार्टी के रूप में जोड़ें`,
                        `+ Add "${searchQuery.trim()}" as New Party`
                      )
                    : loc(
                        language,
                        '+ નવો ગ્રાહક મેન્યુઅલી ઉમેરો',
                        '+ नई पार्टी मैन्युअल रूप से जोड़ें',
                        '+ Add New Party Manually'
                      )}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {loc(
                    language,
                    'નામ, મોબાઈલ નંબર અને સરનામું દાખલ કરો',
                    'नाम, मोबाइल नंबर और पता दर्ज करें',
                    'Type party name, mobile number & notes'
                  )}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1155CC] shrink-0" />
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".vcf,.vcard,.csv,text/vcard,text/csv"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* 4. Scrollable Default Phone Contacts Area */}
        <div className="flex-1 overflow-y-auto bg-slate-50/60">
          {notice && (
            <div className="px-3.5 pt-3">
              <div
                className={`px-3 py-2.5 rounded-md border text-xs font-medium flex items-start gap-2 ${
                  notice.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : notice.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    notice.type === 'success'
                      ? 'text-emerald-600'
                      : notice.type === 'warning'
                      ? 'text-amber-600'
                      : 'text-[#1155CC]'
                  }`}
                />
                <span>{notice.text}</span>
              </div>
            </div>
          )}

          {/* Direct Fullscreen Browser Launcher when preview iframe blocks Android's Default Phone Contacts */}
          {showIframeHint && !inTopLevel && (
            <div className="px-3.5 pt-3">
              <div className="bg-white border border-blue-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                <div className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900 block">
                    {loc(
                      language,
                      'ડિફોલ્ટ Phone Contacts સીધા ખોલવા માટે:',
                      'डिफ़ॉल्ट Phone Contacts सीधे खोलने के लिए:',
                      'Open Default Phone Contacts Directly:'
                    )}
                  </strong>
                  {loc(
                    language,
                    'એપને તમારા ફોનના Chrome બ્રાઉઝરમાં ફુલસ્ક્રીન ખોલો — બટન દબાવતા જ ડિફોલ્ટ Phone Contacts ખુલશે.',
                    'ऐप को अपने फ़ोन के Chrome ब्राउज़र में फुलस्क्रीन खोलें — टैप करते ही डिफ़ॉल्ट Phone Contacts खुल जाएगा।',
                    'Open the app in a full Chrome tab on your phone so tapping instantly launches your default Phone Contacts app.'
                  )}
                </div>
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 py-2 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>
                    {loc(
                      language,
                      'ફોન બ્રાઉઝરમાં ખોલો',
                      'फ़ोन ब्राउज़र में खोलें',
                      'Open in Phone Browser'
                    )}
                  </span>
                </a>
              </div>
            </div>
          )}

          {/* Quick Paste Drawer */}
          {showPasteArea && (
            <div className="px-3.5 pt-3">
              <div className="bg-white border border-blue-200 rounded-lg p-3 space-y-2.5 shadow-2xs">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#1155CC]" />
                  {loc(
                    language,
                    'કોન્ટેક્ટ લિસ્ટ પેસ્ટ કરો (દર લાઇનમાં નામ અને નંબર)',
                    'कॉन्टैक्ट लिस्ट पेस्ट करें (प्रति लाइन नाम और नंबर)',
                    'Paste Contacts (1 per line: Name + Phone)'
                  )}
                </label>
                <textarea
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={loc(
                    language,
                    'રમેશભાઈ પટેલ 9825012345\nસુરેશ ટ્રેડર્સ - +91 98765 43210',
                    'रमेशभाई पटेल 9825012345\nसुरेश ट्रेडर्स - +91 98765 43210',
                    'Rameshbhai Patel 9825012345\nSuresh Traders - +91 98765 43210'
                  )}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPasteArea(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
                  >
                    {loc(language, 'બંધ કરો', 'बंद करें', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleParsePaste}
                    disabled={!pasteText.trim()}
                    className="px-3.5 py-1.5 bg-[#1155CC] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-md"
                  >
                    {loc(language, 'કોન્ટેક્ટ લોડ કરો', 'कॉन्टैक्ट लोड करें', 'Load Contacts')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EMPTY PHONEBOOK STATE: Default Phone Contacts Permission Card */}
          {contacts.length === 0 ? (
            <div className="p-4 space-y-3">
              <div className="bg-white border border-slate-200 rounded-lg p-5 text-center shadow-2xs space-y-4">
                <div className="w-14 h-14 rounded-lg bg-blue-50 border border-blue-200/80 text-[#1155CC] flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-7 h-7" />
                </div>

                <div className="space-y-1 max-w-sm mx-auto">
                  <h4 className="text-base font-extrabold text-slate-900">
                    {loc(
                      language,
                      'ડિફોલ્ટ ફોન કોન્ટેક્ટ્સ ખોલો',
                      'डिफ़ॉल्ट फ़ोन कॉन्टैक्ट्स खोलें',
                      'Open Default Phone Contacts'
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {loc(
                      language,
                      'ખાતાબુકની જેમ તમારા ફોનની ડિફોલ્ટ Contacts એપમાંથી ગ્રાહકો પસંદ કરો અને 1-Click માં ખાતું બનાવો. બધા કોન્ટેક્ટ તમારા ફોનમાં જ સુરક્ષિત રહે છે.',
                      'खाताबुक की तरह अपने फ़ोन के डिफ़ॉल्ट Contacts ऐप से ग्राहक चुनें और 1-Click में खाता बनाएं। सभी कॉन्टैक्ट आपके फ़ोन में ही सुरक्षित रहते हैं।',
                      'Pick one or multiple customers directly from your default Phone Contacts app and add them to your Khata in 1 click. Contacts stay private on your device.'
                    )}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {/* Primary CTA: Open Default Phone Contacts */}
                  <button
                    type="button"
                    onClick={handleOpenDefaultPhoneContacts}
                    disabled={isPickingNative}
                    className="w-full min-h-[46px] px-4 py-2.5 bg-[#1155CC] hover:bg-blue-700 active:scale-[0.99] text-white rounded-md text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-60"
                  >
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>
                      {isPickingNative
                        ? loc(
                            language,
                            'ડિફોલ્ટ ફોન કોન્ટેક્ટ ખૂલી રહ્યા છે...',
                            'डिफ़ॉल्ट फ़ोन कॉन्टैक्ट खुल रहे हैं...',
                            'Opening Phone Contacts...'
                          )
                        : loc(
                            language,
                            'ફોન કોન્ટેક્ટ્સ ખોલો (Default)',
                            'फ़ोन कॉन्टैक्ट्स खोलें (Default)',
                            'Open Default Phone Contacts'
                          )}
                    </span>
                  </button>

                  {/* Instant Offline Phonebook Loaders (.vcf from Phone Contacts + Quick Paste) */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[42px] px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                      <span className="truncate">
                        {loc(language, 'ફોન .vcf લોડ કરો', 'फ़ोन .vcf लोड करें', 'Load Phone .vcf')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPasteArea((prev) => !prev)}
                      className="min-h-[42px] px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                      <span className="truncate">
                        {loc(language, 'નામ-નંબર પેસ્ટ', 'नाम-नंबर पेस्ट', 'Quick Paste')}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-[11px] text-slate-500 leading-relaxed">
                <strong className="text-slate-700">
                  {loc(language, 'બધા ફોન કોન્ટેક્ટ અંદર જોવા માટે:', 'सभी फ़ोन कॉन्टैक्ट अंदर देखने के लिए:', 'To keep your full phonebook inside the app:')}
                </strong>{' '}
                {loc(
                  language,
                  'ફોનની Contacts એપમાં "Export to .vcf" કરી એકવાર અહીં અપલોડ કરો — તમારા બધા જ ફોન કોન્ટેક્ટ A-Z ખાતાબુક યાદીમાં કાયમ માટે દેખાશે.',
                  'फ़ोन के Contacts ऐप से "Export to .vcf" कर एक बार यहाँ अपलोड करें — आपके सभी फ़ोन कॉन्टैक्ट A-Z खाताबुक लिस्ट में हमेशा दिखेंगे।',
                  'Export once from Phone Contacts → Export to .vcf and load here — your entire A–Z phonebook stays ready inside Ughrani like Khatabook.'
                )}
              </div>
            </div>
          ) : (
            /* LOADED PHONEBOOK STATE: In-App Khatabook A-Z Contacts Directory */
            <div className="pb-4">
              {/* Compact Action Strip */}
              <div className="px-3.5 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5 tabular-nums">
                  <Contact className="w-3.5 h-3.5 text-[#1155CC]" />
                  {loc(
                    language,
                    `ફોન કોન્ટેક્ટ્સ (${filteredContacts.length})`,
                    `फ़ोन कॉन्टैक्ट्स (${filteredContacts.length})`,
                    `Phone Contacts (${filteredContacts.length})`
                  )}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleOpenDefaultPhoneContacts}
                    disabled={isPickingNative}
                    className="px-2.5 py-1.5 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>{loc(language, 'ફોન કોન્ટેક્ટ', 'फ़ोन कॉन्टैक्ट', 'Pick Phone')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    <span>.vcf</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPasteArea((p) => !p)}
                    className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <ClipboardPaste className="w-3 h-3" />
                    <span>{loc(language, 'પેસ્ટ', 'पेस्ट', 'Paste')}</span>
                  </button>

                  {remainingToAdd.length > 1 && (
                    <button
                      type="button"
                      onClick={handleAddAllRemaining}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <UserPlus className="w-3 h-3" />
                      <span>
                        {loc(
                          language,
                          `બધા (${remainingToAdd.length})`,
                          `सभी (${remainingToAdd.length})`,
                          `Add All (${remainingToAdd.length})`
                        )}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleClearPhonebookCache}
                    title={loc(language, 'યાદી સાફ કરો', 'लिस्ट साफ़ करें', 'Clear cached contacts')}
                    aria-label="Clear cached contacts"
                    className="w-7 h-7 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* A-Z Contact Rows */}
              {groupedContacts.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-xs font-semibold text-slate-600">
                    {loc(
                      language,
                      `"${searchQuery}" નામનો કોઈ ફોન કોન્ટેક્ટ મળ્યો નથી.`,
                      `"${searchQuery}" नाम का कोई फ़ोन कॉन्टैक्ट नहीं मिला।`,
                      `No phone contact matches "${searchQuery}".`
                    )}
                  </p>
                  {onOpenManualAdd && searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={handleManualAddFromSearch}
                      className="mt-3 px-4 py-2 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>
                        {loc(
                          language,
                          `+ "${searchQuery.trim()}" ઉમેરો`,
                          `+ "${searchQuery.trim()}" जोड़ें`,
                          `+ Add "${searchQuery.trim()}"`
                        )}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                groupedContacts.map((group) => (
                  <div key={group.letter}>
                    <div className="sticky top-0 z-10 px-4 py-1 bg-slate-100/95 backdrop-blur-xs border-b border-slate-200/80 text-[11px] font-extrabold text-slate-500">
                      {group.letter}
                    </div>

                    <div className="divide-y divide-slate-100 bg-white">
                      {group.items.map((contact) => {
                        const existing = findExistingCustomer(contact);
                        const initial = contact.name.slice(0, 2).toUpperCase();

                        return (
                          <div
                            key={contact.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleTapContactRow(contact)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleTapContactRow(contact);
                              }
                            }}
                            className="w-full px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-blue-50/40 active:bg-blue-50 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-md bg-blue-50 text-[#1155CC] border border-blue-200/70 font-bold text-xs flex items-center justify-center shrink-0">
                                {initial}
                              </div>

                              <div className="min-w-0">
                                <div className="font-bold text-sm text-slate-900 truncate">
                                  {contact.name}
                                </div>
                                <div className="text-xs text-slate-500 tabular-nums truncate">
                                  {contact.phone || loc(language, 'નંબર નથી', 'नंबर नहीं', 'No number')}
                                  {contact.notes ? ` · ${contact.notes}` : ''}
                                </div>
                              </div>
                            </div>

                            {existing ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold shrink-0">
                                <Check className="w-3.5 h-3.5" />
                                <span>
                                  {loc(language, 'ખાતામાં છે', 'खाते में है', 'In Khata')}
                                </span>
                              </span>
                            ) : (
                              <span className="min-h-[34px] px-3 py-1.5 rounded-md bg-[#1155CC] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0">
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>{loc(language, 'ઉમેરો', 'जोड़ें', 'ADD')}</span>
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* 5. Instant Khatabook "Added to Khata — Open Khata >" Bar */}
        {lastAddedCustomer && (
          <div className="px-4 py-2.5 bg-emerald-700 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold truncate">
                {loc(
                  language,
                  `"${lastAddedCustomer.name}" ખાતામાં ઉમેરાયા!`,
                  `"${lastAddedCustomer.name}" खाते में जोड़ा गया!`,
                  `Added "${lastAddedCustomer.name}" to Khata!`
                )}
              </span>
            </div>
            {onOpenCustomerDetail && (
              <button
                type="button"
                onClick={() => {
                  const target = lastAddedCustomer;
                  onClose();
                  onOpenCustomerDetail(target);
                }}
                className="px-3 py-1.5 bg-white text-emerald-800 hover:bg-emerald-50 rounded-md text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>{loc(language, 'ખાતું ખોલો', 'खाता खोलें', 'Open Khata')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
