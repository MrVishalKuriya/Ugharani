import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Contact,
  Upload,
  Search,
  Check,
  UserPlus,
  ClipboardPaste,
  Smartphone,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react';
import { CustomerEntity } from '../../../shared/types';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import {
  ImportedContact,
  canInvokeNativeContactPicker,
  getPhoneCompareKey,
  parseContactsCsv,
  parseQuickPasteContacts,
  parseVCardText,
  pickNativePhoneContacts,
} from '../../../shared/utils/contactImporter';

interface ContactImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCustomers: CustomerEntity[];
  onAddCustomer: (name: string, phone: string, notes?: string) => void;
  language: AppLanguage;
}

export const ContactImportModal: React.FC<ContactImportModalProps> = ({
  isOpen,
  onClose,
  existingCustomers,
  onAddCustomer,
  language,
}) => {
  const [contacts, setContacts] = useState<ImportedContact[]>([]);
  const [addedKeys, setAddedKeys] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);
  const [isPickingNative, setIsPickingNative] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nativeSupported = useMemo(() => canInvokeNativeContactPicker(), []);

  // Build lookup set of existing customers (by last-10-digit phone or lowercase name)
  const existingLookup = useMemo(() => {
    const keys = new Set<string>();
    existingCustomers.forEach((c) => {
      const pKey = getPhoneCompareKey(c.whatsappNumber);
      if (pKey) keys.add(`p:${pKey}`);
      if (c.name) keys.add(`n:${c.name.trim().toLowerCase()}`);
    });
    return keys;
  }, [existingCustomers]);

  const isAlreadyInLedger = (contact: ImportedContact): boolean => {
    const pKey = contact.normalizedPhone ? `p:${contact.normalizedPhone}` : '';
    const nKey = `n:${contact.name.trim().toLowerCase()}`;
    return (
      addedKeys.has(contact.id) ||
      (pKey !== '' && existingLookup.has(pKey)) ||
      existingLookup.has(nKey)
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const mergeIncomingContacts = (incoming: ImportedContact[]) => {
    setContacts((prev) => {
      const seen = new Set(
        prev.map((c) => c.normalizedPhone || c.name.trim().toLowerCase())
      );
      const next = [...prev];
      incoming.forEach((c) => {
        const key = c.normalizedPhone || c.name.trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          next.push(c);
        }
      });
      return next;
    });
  };

  // 1-Click Native Android Phone Contacts Picker (adds selected contacts immediately!)
  const handleNativePick = async () => {
    setIsPickingNative(true);
    setStatusBanner(null);

    const result = await pickNativePhoneContacts(true);
    setIsPickingNative(false);

    if (result.contacts.length > 0) {
      let addedCount = 0;
      let skippedCount = 0;
      const newlyAddedIds = new Set(addedKeys);

      result.contacts.forEach((c) => {
        if (isAlreadyInLedger(c)) {
          skippedCount++;
        } else {
          onAddCustomer(c.name, c.phone, c.notes || '');
          newlyAddedIds.add(c.id);
          addedCount++;
        }
      });

      setAddedKeys(newlyAddedIds);
      mergeIncomingContacts(result.contacts);
      setStatusBanner({
        type: 'success',
        text: loc(
          language,
          `${addedCount} નવા ગ્રાહકો 1-Click માં ખાતામાં ઉમેરાયા${skippedCount > 0 ? ` (${skippedCount} પહેલેથી હાજર)` : ''}.`,
          `${addedCount} नई पार्टियां 1-Click में खाते में जोड़ी गईं${skippedCount > 0 ? ` (${skippedCount} पहले से मौजूद)` : ''}।`,
          `Added ${addedCount} ${addedCount === 1 ? 'party' : 'parties'} in 1 click${skippedCount > 0 ? ` (${skippedCount} already in ledger)` : ''}.`
        ),
      });
      return;
    }

    if (result.errorCode === 'IFRAME_BLOCKED' || result.errorCode === 'UNSUPPORTED') {
      setShowPasteArea(true);
      setStatusBanner({
        type: 'info',
        text: loc(
          language,
          'આ બ્રાઉઝર/વિન્ડોમાં સીધો ફોન કોન્ટેક્ટ પિકર ઉપલબ્ધ નથી (Android Chrome માં સીધું ચાલે છે). નીચે .vcf ફાઇલ અપલોડ કરો અથવા નામ-નંબર પેસ્ટ કરી 1-Click ઉમેરો.',
          'इस ब्राउज़र/विंडो में सीधा फोन कॉन्टैक्ट पिकर उपलब्ध नहीं है (Android Chrome में सीधा काम करता है)। नीचे .vcf फ़ाइल अपलोड करें या नाम-नंबर पेस्ट कर 1-Click जोड़ें।',
          'Direct phone contact picker works on Android Chrome (outside embedded previews). On Windows/desktop, upload a .vcf/.csv file or paste contacts below to add in 1 click.'
        ),
      });
    }
  };

  // Upload .vcf (Android/Google/iOS Contacts) or .csv file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const isCsv = file.name.toLowerCase().endsWith('.csv');
      const parsed = isCsv ? parseContactsCsv(text) : parseVCardText(text);

      if (parsed.length === 0) {
        setStatusBanner({
          type: 'info',
          text: loc(
            language,
            'આ ફાઇલમાં કોઈ માન્ય કોન્ટેક્ટ મળ્યા નથી. કૃપા કરીને .vcf અથવા .csv ફાઇલ પસંદ કરો.',
            'इस फ़ाइल में कोई मान्य कॉन्टैक्ट नहीं मिला। कृपया .vcf या .csv फ़ाइल चुनें।',
            'No valid contacts found in this file. Please choose a .vcf or .csv export.'
          ),
        });
      } else {
        mergeIncomingContacts(parsed);
        setStatusBanner({
          type: 'success',
          text: loc(
            language,
            `${parsed.length} કોન્ટેક્ટ લોડ થયા — કોઈપણ નામ પર 1-Click થી ખાતામાં ઉમેરો.`,
            `${parsed.length} कॉन्टैक्ट लोड हुए — किसी भी नाम पर 1-Click से खाते में जोड़ें।`,
            `Loaded ${parsed.length} contacts — tap + Add on any row or Add All in 1 click.`
          ),
        });
      }
    } catch {
      setStatusBanner({
        type: 'info',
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

  // Parse pasted lines (e.g. from WhatsApp / Google Contacts)
  const handleParsePaste = () => {
    const parsed = parseQuickPasteContacts(pasteText);
    if (parsed.length === 0) return;

    mergeIncomingContacts(parsed);
    setPasteText('');
    setShowPasteArea(false);
    setStatusBanner({
      type: 'success',
      text: loc(
        language,
        `${parsed.length} કોન્ટેક્ટ તૈયાર છે — 1-Click થી ઉમેરો.`,
        `${parsed.length} कॉन्टैक्ट तैयार हैं — 1-Click से जोड़ें।`,
        `${parsed.length} contact${parsed.length === 1 ? '' : 's'} ready — tap + Add or Add All.`
      ),
    });
  };

  // True 1-Click add single contact
  const handleOneClickAdd = (contact: ImportedContact) => {
    if (isAlreadyInLedger(contact)) return;
    onAddCustomer(contact.name, contact.phone, contact.notes || '');
    setAddedKeys((prev) => {
      const next = new Set(prev);
      next.add(contact.id);
      return next;
    });
  };

  const filteredContacts = contacts.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.notes || '').toLowerCase().includes(q)
    );
  });

  const remainingToAdd = filteredContacts.filter((c) => !isAlreadyInLedger(c));

  // 1-Click bulk add all remaining contacts
  const handleAddAllRemaining = () => {
    if (remainingToAdd.length === 0) return;
    const nextAdded = new Set(addedKeys);
    remainingToAdd.forEach((c) => {
      onAddCustomer(c.name, c.phone, c.notes || '');
      nextAdded.add(c.id);
    });
    setAddedKeys(nextAdded);
    setStatusBanner({
      type: 'success',
      text: loc(
        language,
        `${remainingToAdd.length} ગ્રાહકો એક જ ક્લિકમાં ખાતામાં ઉમેરાયા!`,
        `${remainingToAdd.length} पार्टियां एक ही क्लिक में खाते में जोड़ी गईं!`,
        `Added all ${remainingToAdd.length} contacts to your ledger in 1 click!`
      ),
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-lg sm:rounded-lg shadow-2xl border border-slate-200 overflow-hidden">
        {/* Khatabook Blue Header */}
        <div className="bg-[#1155CC] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-md bg-white/15 flex items-center justify-center shrink-0">
              <Contact className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base leading-tight truncate">
                {loc(
                  language,
                  'ફોન કોન્ટેક્ટમાંથી 1-Click ગ્રાહક ઉમેરો',
                  'फ़ोन कॉन्टैक्ट से 1-Click पार्टी जोड़ें',
                  '1-Click Add from Phone Contacts'
                )}
              </h3>
              <p className="text-[11px] text-blue-100 truncate mt-0.5">
                {loc(
                  language,
                  'Android કોન્ટેક્ટ્સ, .vcf ફાઇલ અથવા ઝડપી પેસ્ટ',
                  'Android कॉन्टैक्ट्स, .vcf फ़ाइल या क्विक पेस्ट',
                  'Android Phonebook, .vcf/.csv export, or Quick Paste'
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

        {/* Body */}
        <div className="p-4 space-y-3.5 overflow-y-auto flex-1 bg-slate-50/70">
          {/* Primary 1-Click Action Deck */}
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5">
            {/* 1. Native Android Phone Contacts 1-Click Picker */}
            <button
              type="button"
              onClick={handleNativePick}
              disabled={isPickingNative}
              className="w-full min-h-[46px] px-4 py-2.5 bg-[#1155CC] hover:bg-blue-700 active:scale-[0.99] text-white rounded-md font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-60"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">
                {isPickingNative
                  ? loc(language, 'કોન્ટેક્ટ ખૂલી રહ્યા છે...', 'कॉन्टैक्ट खुल रहे हैं...', 'Opening Contacts...')
                  : loc(
                      language,
                      'ફોન કોન્ટેક્ટ ખોલો (1-Click Add)',
                      'फ़ोन कॉन्टैक्ट खोलें (1-Click Add)',
                      'Open Phone Contacts (1-Click Add)'
                    )}
              </span>
            </button>

            {/* 2. Secondary Import Options (.vcf/.csv + Quick Paste) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-3 py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1155CC] border border-slate-200 hover:border-blue-300 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {loc(language, '.vcf / .csv અપલોડ', '.vcf / .csv अपलोड', 'Upload .vcf / .csv')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowPasteArea((prev) => !prev)}
                className={`min-h-[42px] px-3 py-2 border rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  showPasteArea
                    ? 'bg-blue-50 text-[#1155CC] border-blue-300'
                    : 'bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1155CC] border-slate-200 hover:border-blue-300'
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {loc(language, 'નામ-નંબર પેસ્ટ કરો', 'नाम-नंबर पेस्ट करें', 'Quick Paste')}
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".vcf,.vcard,.csv,text/vcard,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {!nativeSupported && (
              <p className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-0.5">
                <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  {loc(
                    language,
                    'Android ફોન પર સીધા ફોનબુક ખુલશે. કમ્પ્યુટર પર Google Contacts માંથી .vcf/.csv અપલોડ કરો અથવા નીચે પેસ્ટ કરો.',
                    'Android फ़ोन पर सीधा फ़ोनबुक खुलेगा। कंप्यूटर पर Google Contacts से .vcf/.csv अपलोड करें या नीचे पेस्ट करें।',
                    'Android Chrome opens your phonebook directly. On Windows/Desktop, upload a Google Contacts .vcf/.csv file or Quick Paste contacts.'
                  )}
                </span>
              </p>
            )}
          </div>

          {/* Quick Paste Drawer */}
          {showPasteArea && (
            <div className="bg-white border border-blue-200 rounded-lg p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#1155CC]" />
                  {loc(
                    language,
                    'એક કે વધુ કોન્ટેક્ટ પેસ્ટ કરો (દર લાઇનમાં 1 ગ્રાહક)',
                    'एक या अधिक कॉन्टैक्ट पेस्ट करें (प्रति लाइन 1 पार्टी)',
                    'Paste 1 or more contacts (1 per line)'
                  )}
                </label>
              </div>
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
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteArea(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  {loc(language, 'બંધ કરો', 'बंद करें', 'Close')}
                </button>
                <button
                  type="button"
                  onClick={handleParsePaste}
                  disabled={!pasteText.trim()}
                  className="px-3.5 py-1.5 bg-[#1155CC] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-md"
                >
                  {loc(language, 'કોન્ટેક્ટ શોધો', 'कॉन्टैक्ट निकालें', 'Extract Contacts')}
                </button>
              </div>
            </div>
          )}

          {/* Status Feedback Banner */}
          {statusBanner && (
            <div
              className={`px-3 py-2.5 rounded-md border text-xs font-medium flex items-start gap-2 ${
                statusBanner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              {statusBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              )}
              <span>{statusBanner.text}</span>
            </div>
          )}

          {/* Loaded Contacts List with 1-Click Add per row */}
          {contacts.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              {/* List Search & Bulk Add Bar */}
              <div className="p-2.5 border-b border-slate-200 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between bg-slate-50">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={loc(
                      language,
                      'કોન્ટેક્ટ શોધો...',
                      'कॉन्टैक्ट खोजें...',
                      'Search contacts...'
                    )}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {remainingToAdd.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAddAllRemaining}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-md flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>
                      {loc(
                        language,
                        `બધા ઉમેરો (${remainingToAdd.length})`,
                        `सभी जोड़ें (${remainingToAdd.length})`,
                        `Add All (${remainingToAdd.length})`
                      )}
                    </span>
                  </button>
                )}
              </div>

              {/* Contacts Rows */}
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {filteredContacts.map((contact) => {
                  const alreadyAdded = isAlreadyInLedger(contact);
                  const initial = contact.name.slice(0, 2).toUpperCase();

                  return (
                    <div
                      key={contact.id}
                      className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-md bg-blue-50 text-[#1155CC] border border-blue-200/70 font-bold text-xs flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 truncate">
                            {contact.name}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums truncate">
                            {contact.phone || loc(language, 'નંબર નથી', 'नंबर नहीं', 'No phone')}
                            {contact.notes ? ` · ${contact.notes}` : ''}
                          </div>
                        </div>
                      </div>

                      {alreadyAdded ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          {loc(language, 'ઉમેરાયું', 'जोड़ा गया', 'Added')}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOneClickAdd(contact)}
                          className="min-h-[36px] px-3 py-1.5 rounded-md bg-[#1155CC] hover:bg-blue-700 active:scale-95 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-all"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{loc(language, '+ ઉમેરો', '+ जोड़ें', '+ Add')}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 tabular-nums">
            {loc(
              language,
              `કુલ ગ્રાહકો: ${existingCustomers.length}`,
              `कुल पार्टियां: ${existingCustomers.length}`,
              `Total Parties: ${existingCustomers.length}`
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-md transition-colors"
          >
            {loc(language, 'પૂર્ણ થયું', 'पूर्ण', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
};
