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
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CustomerEntity } from '../../../shared/types';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import {
  ImportedContact,
  canInvokeNativeContactPicker,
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
  syncGooglePhoneContacts,
} from '../../../shared/utils/contactImporter';

interface ContactImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  existingCustomers: CustomerEntity[];
  onAddCustomer: (name: string, phone: string, notes?: string) => CustomerEntity;
  onOpenCustomerDetail?: (customer: CustomerEntity) => void;
  onOpenManualAdd?: (prefill?: { name?: string; phone?: string }) => void;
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
  language,
}) => {
  const [contacts, setContacts] = useState<ImportedContact[]>(() =>
    loadCachedPhonebook(userId)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [isPickingNative, setIsPickingNative] = useState(false);
  const [isSyncingGoogle, setIsSyncingGoogle] = useState(false);
  const [showIframeHint, setShowIframeHint] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'info' | 'warning';
    text: string;
  } | null>(null);
  const [lastAddedCustomer, setLastAddedCustomer] = useState<CustomerEntity | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const inTopLevel = useMemo(() => isTopLevelWindow(), []);
  const onAndroid = useMemo(() => isAndroidDevice(), []);
  const nativeSupported = useMemo(() => isNativeContactPickerSupported(), []);
  const canUseNativeNow = useMemo(() => canInvokeNativeContactPicker(), []);

  // Reload user's cached phonebook whenever modal opens or user changes
  useEffect(() => {
    if (isOpen) {
      setContacts(loadCachedPhonebook(userId));
      setNotice(null);
      setLastAddedCustomer(null);
      setShowIframeHint(false);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
    }
  }, [isOpen, userId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Map existing customers by phone key and lowercase name for instant "In Khata" lookup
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

  // 1. Primary Permission Flow: Android Native Phone Contacts (or Google Contacts on Desktop)
  const handleAllowPhoneContacts = async () => {
    setNotice(null);
    setShowIframeHint(false);

    // If native Contact Picker is directly available (top-level Android Chrome/Edge)
    if (canUseNativeNow) {
      setIsPickingNative(true);
      const result = await pickNativePhoneContacts(true);
      setIsPickingNative(false);

      if (result.contacts.length > 0) {
        setContactsPermissionFlag(userId, true);
        const updatedCache = mergeIntoCachedPhonebook(userId, result.contacts);
        setContacts(updatedCache);

        // If user picked 1–5 contacts from phonebook, also auto-add them to Khata in 1 click!
        if (result.contacts.length <= 5) {
          let added = 0;
          let latest: CustomerEntity | null = null;
          result.contacts.forEach((c) => {
            if (!findExistingCustomer(c)) {
              latest = onAddCustomer(c.name, c.phone, c.notes || '');
              added++;
            }
          });
          if (latest) setLastAddedCustomer(latest);
          setNotice({
            type: 'success',
            text: loc(
              language,
              `${added > 0 ? `${added} નવા ગ્રાહક ખાતામાં ઉમેરાયા અને ` : ''}${result.contacts.length} ફોન કોન્ટેક્ટ સેવ થયા.`,
              `${added > 0 ? `${added} नई पार्टी खाते में जोड़ी गईं और ` : ''}${result.contacts.length} फ़ोन कॉन्टैक्ट लोड हुए।`,
              `${added > 0 ? `Added ${added} to Khata & ` : ''}Loaded ${result.contacts.length} phone contact${result.contacts.length === 1 ? '' : 's'}.`
            ),
          });
        } else {
          setNotice({
            type: 'success',
            text: loc(
              language,
              `${result.contacts.length} ફોન કોન્ટેક્ટ લોડ થયા — કોઈપણ નામ પર ટેપ કરી 1-Click ઉમેરો.`,
              `${result.contacts.length} फ़ोन कॉन्टैक्ट लोड हुए — किसी भी नाम पर टैप कर 1-Click जोड़ें।`,
              `Loaded ${result.contacts.length} phone contacts — tap any contact to add in 1 click.`
            ),
          });
        }
        return;
      }

      if (result.errorCode === 'CANCELLED') return;

      if (result.errorCode === 'IFRAME_BLOCKED') {
        setShowIframeHint(true);
        return;
      }

      if (result.errorCode === 'PERMISSION_DENIED') {
        setNotice({
          type: 'warning',
          text: loc(
            language,
            'ફોન કોન્ટેક્ટની પરવાનગી રદ કરવામાં આવી. નીચે Google Contacts અથવા .vcf ફાઇલ વાપરી શકો છો.',
            'फ़ोन कॉन्टैक्ट अनुमति अस्वीकार की गई। नीचे Google Contacts या .vcf फ़ाइल का उपयोग करें।',
            'Contacts permission was denied. You can sync Google Contacts or upload a .vcf file below.'
          ),
        });
        return;
      }
    }

    // If running inside an iframe on Android (e.g., AI Studio preview)
    if (!inTopLevel && (onAndroid || nativeSupported)) {
      setShowIframeHint(true);
      setNotice({
        type: 'info',
        text: loc(
          language,
          'Android ફોનના સીધા કોન્ટેક્ટ ખોલવા માટે "નવા ટેબમાં ખોલો" પર ટેપ કરો, અથવા નીચે Google Contacts / .vcf વાપરો.',
          'Android फ़ोन के सीधे कॉन्टैक्ट खोलने के लिए "नए टैब में खोलें" पर टैप करें, या नीचे Google Contacts / .vcf उपयोग करें।',
          'Android browser security blocks Phone Contacts inside preview frames. Tap "Open Fullscreen" below for native Phone Contacts, or sync Google Contacts / upload .vcf.'
        ),
      });
      return;
    }

    // On Windows / Desktop browsers (where navigator.contacts doesn't exist), launch Google Contacts sync directly
    await handleSyncGoogleContacts();
  };

  // 2. Real Google Contacts Permission Sync (Android/Google Phonebook via People API)
  const handleSyncGoogleContacts = async () => {
    setIsSyncingGoogle(true);
    setNotice(null);

    const res = await syncGooglePhoneContacts();
    setIsSyncingGoogle(false);

    if (res.contacts.length > 0) {
      setContactsPermissionFlag(userId, true);
      const updatedCache = mergeIntoCachedPhonebook(userId, res.contacts);
      setContacts(updatedCache);
      setNotice({
        type: 'success',
        text: loc(
          language,
          `Google Contacts માંથી ${res.contacts.length} ફોન કોન્ટેક્ટ સિંક થયા! કોઈપણ નામ પર 1-Click ઉમેરો.`,
          `Google Contacts से ${res.contacts.length} फ़ोन कॉन्टैक्ट सिंक हुए! किसी भी नाम पर 1-Click जोड़ें।`,
          `Synced ${res.contacts.length} contacts from Google Contacts! Tap any contact to add in 1 click.`
        ),
      });
      return;
    }

    if (res.errorCode === 'CANCELLED') return;

    if (res.errorCode === 'POPUP_BLOCKED') {
      setNotice({
        type: 'warning',
        text: loc(
          language,
          'બ્રાઉઝરે Google પરવાનગી વિન્ડો બ્લોક કરી છે. પોપઅપ ચાલુ કરી ફરી પ્રયાસ કરો અથવા .vcf ફાઇલ અપલોડ કરો.',
          'ब्राउज़र ने Google अनुमति पॉपअप ब्लॉक किया है। पॉपअप अनुमति दें या .vcf फ़ाइल अपलोड करें।',
          'Popup was blocked by your browser. Allow popups to grant Google Contacts permission, or upload a .vcf file below.'
        ),
      });
      return;
    }

    // OAuth client origin/brand not enabled or API error — guide cleanly to .vcf / Paste / Fullscreen
    setNotice({
      type: 'info',
      text: loc(
        language,
        'આ પ્રિવ્યૂ લિંક પર Google Contacts OAuth બ્લોક છે. ફોનમાંથી કોન્ટેક્ટ્સ ઉમેરવા નીચે ".vcf ફાઇલ અપલોડ" કરો અથવા "નામ-નંબર પેસ્ટ" કરો (Android પર "નવા ટેબમાં ખોલો" થી સીધું ચાલશે).',
        'इस प्रीव्यू लिंक पर Google Contacts अनुमति उपलब्ध नहीं है। कॉन्टैक्ट जोड़ने के लिए नीचे ".vcf फ़ाइल अपलोड" या "क्विक पेस्ट" करें (Android पर "नए टैब में खोलें" से सीधा फ़ोनबुक खुलेगा)।',
        'Google Contacts sync requires OAuth consent enabled on this domain. Use ".vcf / .csv Upload" (export from Phone/Google Contacts), "Quick Paste", or open in a full browser tab on Android for native Phone Contacts.'
      ),
    });
  };

  // 3. Upload .vcf / .csv exported from Phone Contacts or Google Contacts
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
            'No valid contacts with phone numbers found in this file.'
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
            `${parsed.length} ફોન કોન્ટેક્ટ સેવ થયા — હવે કોઈપણ નામ પર 1-Click થી ખાતામાં ઉમેરો!`,
            `${parsed.length} फ़ोन कॉन्टैक्ट लोड हुए — अब किसी भी नाम पर 1-Click से खाते में जोड़ें!`,
            `Loaded ${parsed.length} contacts into your Khatabook directory — tap any contact to add in 1 click!`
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

  // 4. Quick Paste multiple contacts (e.g. from WhatsApp / phone notepad)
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
        `Added ${parsed.length} contact${parsed.length === 1 ? '' : 's'} to your directory — tap to add to Khata.`
      ),
    });
  };

  // True 1-Tap Contact Add (just like Khatabook!)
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

  // 1-Click Add All Remaining Visible Contacts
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

  // Khatabook "+ Add New Party" row handler (prefills typed search query as name or phone)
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
        {/* 1. Authentic Khatabook Blue Top Navigation Bar */}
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
                  'ગ્રાહક / પાર્ટી ઉમેરો',
                  'पार्टी / ग्राहक जोड़ें',
                  'Add Party from Contacts'
                )}
              </h3>
              <p className="text-[11px] text-blue-100 truncate mt-0.5 tabular-nums">
                {contacts.length > 0
                  ? loc(
                      language,
                      `${contacts.length} ફોન કોન્ટેક્ટ ઉપલબ્ધ`,
                      `${contacts.length} फ़ोन कॉन्टैक्ट उपलब्ध`,
                      `${contacts.length} Phone Contacts synced`
                    )
                  : loc(
                      language,
                      'ફોન કોન્ટેક્ટમાંથી 1-Click ઉમેરો',
                      'फ़ोन कॉन्टैक्ट से 1-Click जोड़ें',
                      '1-Tap Add from Phonebook'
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
                'ગ્રાહકનું નામ અથવા મોબાઈલ નંબર લખો...',
                'पार्टी का नाम या मोबाइल नंबर लिखें...',
                'Search contact name or phone number...'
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

        {/* 3. Khatabook "+ Add New Party" Direct Row (Pinned below Search) */}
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
                    'નામ, મોબાઈલ નંબર અને નોંધ સાથે ઉમેરો',
                    'नाम, मोबाइल नंबर और विवरण के साथ जोड़ें',
                    'Enter name, mobile number & address'
                  )}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1155CC] shrink-0" />
          </button>
        )}

        {/* Hidden file input for .vcf / .csv */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".vcf,.vcard,.csv,text/vcard,text/csv"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* 4. Scrollable Contacts Directory / Permission Area */}
        <div className="flex-1 overflow-y-auto bg-slate-50/60">
          {/* Status / Error / Hint Banners */}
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

          {/* Android Iframe Fullscreen Launch Helper (when user taps Phone Contacts inside preview iframe) */}
          {showIframeHint && !inTopLevel && (
            <div className="px-3.5 pt-3">
              <div className="bg-white border border-blue-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                <div className="text-xs text-slate-700">
                  <strong className="text-slate-900 block">
                    {loc(
                      language,
                      'સીધી Phone Contacts પરવાનગી માટે:',
                      'सीधी Phone Contacts अनुमति के लिए:',
                      'For Native Android Phone Contacts Permission:'
                    )}
                  </strong>
                  {loc(
                    language,
                    'એપને સીધી બ્રાઉઝર ટેબમાં ખોલો — Android ફોનબુક તરત જ ખુલશે.',
                    'ऐप को सीधे ब्राउज़र टैब में खोलें — Android फ़ोनबुक तुरंत खुलेगी।',
                    'Open this app in a full browser tab (outside the preview frame) so Android Chrome grants direct Phonebook access.'
                  )}
                </div>
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3.5 py-2 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>
                    {loc(language, 'નવા ટેબમાં ખોલો', 'नए टैब में खोलें', 'Open Fullscreen')}
                  </span>
                </a>
              </div>
            </div>
          )}

          {/* Quick Paste Drawer (toggleable anytime) */}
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

          {/* EMPTY PHONEBOOK STATE: Authentic Khatabook Contacts Permission Card */}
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
                      'ફોન કોન્ટેક્ટ્સની પરવાનગી આપો',
                      'फ़ोन कॉन्टैक्ट्स की अनुमति दें',
                      'Allow Contacts Permission'
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {loc(
                      language,
                      'ખાતાબુકની જેમ તમારા ફોનના બધા ગ્રાહકો અહીં દેખાશે — કોઈપણ નામ પર 1-Click ટેપ કરી ખાતું શરૂ કરો. તમારો ડેટા 100% સુરક્ષિત છે.',
                      'खाताबुक की तरह आपके फ़ोन के सभी संपर्क यहाँ दिखेंगे — किसी भी नाम पर 1-Click टैप कर खाता शुरू करें। आपका डेटा 100% सुरक्षित है।',
                      'Just like Khatabook, view all your phone contacts here and add any customer in 1 tap. Your contacts stay private on your device.'
                    )}
                  </p>
                </div>

                {/* Primary Permission CTA */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleAllowPhoneContacts}
                    disabled={isPickingNative || isSyncingGoogle}
                    className="w-full min-h-[46px] px-4 py-2.5 bg-[#1155CC] hover:bg-blue-700 active:scale-[0.99] text-white rounded-md text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-60"
                  >
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>
                      {isPickingNative
                        ? loc(language, 'ફોન કોન્ટેક્ટ ખૂલી રહ્યા છે...', 'फ़ोन कॉन्टैक्ट खुल रहे हैं...', 'Opening Phone Contacts...')
                        : isSyncingGoogle
                        ? loc(language, 'Google Contacts સિંક થઈ રહ્યા છે...', 'Google Contacts सिंक हो रहे हैं...', 'Syncing Google Contacts...')
                        : canUseNativeNow
                        ? loc(language, 'ફોન કોન્ટેક્ટ પરવાનગી આપો', 'फ़ोन कॉन्टैक्ट अनुमति दें', 'Allow Phone Contacts')
                        : loc(language, 'ફોન / Google કોન્ટેક્ટ પરવાનગી આપો', 'फ़ोन / Google कॉन्टैक्ट अनुमति दें', 'Allow Contacts Permission')}
                    </span>
                  </button>

                  {/* If native Android picker is available, also provide Google Contacts sync as second option */}
                  {canUseNativeNow && (
                    <button
                      type="button"
                      onClick={handleSyncGoogleContacts}
                      disabled={isSyncingGoogle}
                      className="w-full min-h-[42px] px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingGoogle ? 'animate-spin' : ''}`} />
                      <span>
                        {loc(
                          language,
                          'બધા Google ફોન કોન્ટેક્ટ સિંક કરો',
                          'सभी Google फ़ोन कॉन्टैक्ट सिंक करें',
                          'Sync Full Google Phonebook'
                        )}
                      </span>
                    </button>
                  )}

                  {/* Always-working Instant Fallback Import Buttons (.vcf / .csv & Quick Paste) */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[42px] px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#1155CC] shrink-0" />
                      <span className="truncate">
                        {loc(language, '.vcf / .csv ફાઇલ', '.vcf / .csv फ़ाइल', 'Import .vcf / .csv')}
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

              {/* Helpful 1-line Android / Google Contacts .vcf export tip */}
              <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-[11px] text-slate-500 leading-relaxed">
                <strong className="text-slate-700">
                  {loc(language, 'ઝડપી રીત:', 'आसान तरीका:', 'Quick Tip:')}
                </strong>{' '}
                {loc(
                  language,
                  'ફોનની Contacts એપ → Fix & manage → Export to .vcf ફાઇલ સેવ કરી અહીં અપલોડ કરશો તો તમારા બધા જ ફોન કોન્ટેક્ટ્સ કાયમ માટે અહીં ખાતાબુકની જેમ દેખાશે.',
                  'फ़ोन के Contacts ऐप → Fix & manage → Export to .vcf फ़ाइल यहाँ अपलोड करें — आपके सभी फ़ोन कॉन्टैक्ट हमेशा खाताबुक की तरह दिखेंगे।',
                  'Export your phonebook once from Phone Contacts → Export to .vcf (or contacts.google.com) and upload here — your entire phonebook stays searchable inside Ughrani like Khatabook.'
                )}
              </div>
            </div>
          ) : (
            /* LOADED PHONEBOOK STATE: Authentic Khatabook A-Z Contacts Directory */
            <div className="pb-4">
              {/* Compact Directory Action Bar */}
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
                    onClick={handleAllowPhoneContacts}
                    disabled={isPickingNative || isSyncingGoogle}
                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200 rounded-md text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${isPickingNative || isSyncingGoogle ? 'animate-spin' : ''}`}
                    />
                    <span>{loc(language, 'વધુ લોડ', 'और लोड', 'Sync More')}</span>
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
                    title={loc(language, 'કેશ સાફ કરો', 'कैश साफ़ करें', 'Clear cached contacts')}
                    aria-label="Clear cached contacts"
                    className="w-7 h-7 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* A-Z Alphabetical Contact Groups */}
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
                    {/* Sticky Alphabet Header */}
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
                              {contact.photoUrl ? (
                                <img
                                  src={contact.photoUrl}
                                  alt={contact.name}
                                  className="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-md bg-blue-50 text-[#1155CC] border border-blue-200/70 font-bold text-xs flex items-center justify-center shrink-0">
                                  {initial}
                                </div>
                              )}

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

        {/* 5. Khatabook Instant "Added to Khata — Open Khata >" Confirmation Bar */}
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
