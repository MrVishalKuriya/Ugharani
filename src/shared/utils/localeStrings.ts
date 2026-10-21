export type AppLanguage = 'gu' | 'hi' | 'en';

export const UI_TRANSLATIONS = {
  // Common / Navbar
  appName: { gu: 'ઉઘરાણી', hi: 'उघराणी', en: 'Ugharani' },
  appTagline: {
    gu: 'ડિજિટલ ખાતાવહી અને ચુકવણી કેન્દ્ર',
    hi: 'डिजिटल बहीखाता एवं भुगतान केंद्र',
    en: 'Digital Ledger & Verification Hub',
  },
  autoSync: { gu: 'Google ઓટો-સિંક', hi: 'Google ऑटो-सिंक', en: 'Google Auto-Sync' },

  // Tabs
  tabDues: { gu: 'હિસાબ', hi: 'हिसाब', en: 'Dues' },
  tabCustomers: { gu: 'ગ્રાહકો', hi: 'पार्टी', en: 'Parties' },
  tabVerify: { gu: 'તપાસો', hi: 'सत्यापन', en: 'Verify Hub' },
  tabReports: { gu: 'રિપોર્ટ', hi: 'रिपोर्ट', en: 'Reports' },
  tabSettings: { gu: 'સેટિંગ્સ', hi: 'सेटिंग्स', en: 'Settings' },

  // Summary Cards
  youWillGet: { gu: 'તમારે લેવાના', hi: 'आपको मिलेगा', en: 'You Will Get' },
  youWillGive: { gu: 'તમારે આપવાના', hi: 'आपको देना है', en: 'You Will Give' },
  receivablesNote: {
    gu: 'ગ્રાહકો પાસેથી આવવાની બાકી રકમ',
    hi: 'ग्राहकों से आने वाली कुल बकाया राशि',
    en: 'Receivables from market parties',
  },
  payablesNote: {
    gu: 'વેપારીઓને ચુકવવાની બાકી રકમ',
    hi: 'आपूर्तिकर्ताओं को देय कुल राशि',
    en: 'Payables to suppliers & partners',
  },
  netLedgerBalance: {
    gu: 'ચોખ્ખું ખાતાવહી બેલેન્સ (Net)',
    hi: 'शुद्ध बहीखाता शेष (Net)',
    en: 'Net Ledger Balance',
  },
  positiveInflow: {
    gu: 'ધનત્મક (ચોખ્ખો નફો/લેણું)',
    hi: 'धनात्मक (शुद्ध लाभ/लेना)',
    en: 'Positive Net Inflow',
  },
  negativeOutflow: {
    gu: 'ઋણાત્મક (દેવું)',
    hi: 'ऋणात्मक (देय राशि)',
    en: 'Net Outflow',
  },

  // Actions & Buttons
  addDueEntry: { gu: '+ નવો હિસાબ ઉમેરો', hi: '+ नया हिसाब जोड़ें', en: '+ Add Due Entry' },
  addParty: { gu: '+ નવા ગ્રાહક ઉમેરો', hi: '+ नई पार्टी जोड़ें', en: '+ Add Party' },
  searchDuesPlaceholder: {
    gu: 'ગ્રાહક, ફોન નંબર અથવા બિલ વિગત શોધો...',
    hi: 'ग्राहक, फोन या बिल विवरण खोजें...',
    en: 'Search party name, phone, or bill description...',
  },
  searchPartyPlaceholder: {
    gu: 'ગ્રાહકનું નામ અથવા મોબાઈલ નંબર શોધો...',
    hi: 'पार्टी का नाम या मोबाइल नंबर खोजें...',
    en: 'Search party name or mobile number...',
  },
  whatsapp: { gu: 'વોટ્સએપ', hi: 'व्हाट्सएप', en: 'WhatsApp' },
  sendReminder: { gu: 'યાદી મોકલો', hi: 'याद दिलाएं', en: 'Send Reminder' },
  qrCode: { gu: 'QR કોડ', hi: 'QR कोड', en: 'QR Code' },
  markPaid: { gu: 'ચુકવાઈ ગયું', hi: 'पूर्ण मार्क करें', en: 'Mark Paid' },
  settled: { gu: 'ચુકવાઈ ગયું', hi: 'पूर्ण', en: 'Settled' },
  overdue: { gu: 'મુદત વીતી ગઈ', hi: 'अतिदेय', en: 'Overdue' },
  pending: { gu: 'બાકી', hi: 'बकाया', en: 'Pending' },
  clear: { gu: 'ક્લીયર', hi: 'क्लियर', en: 'Clear' },

  // Dues Card Badges & Headers
  receivableAmount: { gu: 'લેવાની રકમ', hi: 'लेने की राशि', en: 'RECEIVABLE AMOUNT' },
  payableAmount: { gu: 'આપવાની રકમ', hi: 'देने की राशि', en: 'PAYABLE AMOUNT' },
  dueAmount: { gu: 'બાકી રકમ', hi: 'बकाया राशि', en: 'DUE AMOUNT' },
  amount: { gu: 'રકમ', hi: 'राशि', en: 'AMOUNT' },
  reference: { gu: 'સંદર્ભ', hi: 'संदर्भ', en: 'Ref' },

  // Empty States
  noDuesFound: { gu: 'કોઈ હિસાબ મળ્યો નથી', hi: 'कोई हिसाब नहीं मिला', en: 'No dues found' },
  noDuesFoundDesc: {
    gu: 'ખાતાવહીમાં નવો વ્યવહાર દાખલ કરવા ઉપરના બટન પર ક્લિક કરો.',
    hi: 'बहीखाते में नया लेन-देन जोड़ने के लिए ऊपर दिए गए बटन पर क्लिक करें।',
    en: 'Click the button above to record your first transaction in the ledger.',
  },
  noPartiesFound: { gu: 'કોઈ ગ્રાહક મળ્યા નથી', hi: 'कोई पार्टी नहीं मिली', en: 'No parties found' },
  noPartiesFoundDesc: {
    gu: 'ખાતાવહીમાં ગ્રાહક ઉમેરવા ઉપરના બટન પર ક્લિક કરો.',
    hi: 'बहीखाते में ग्राहक जोड़ने के लिए ऊपर दिए गए बटन पर क्लिक करें।',
    en: 'Click the button above to add your first customer / party.',
  },
};

export function t(key: keyof typeof UI_TRANSLATIONS, lang: AppLanguage): string {
  const item = UI_TRANSLATIONS[key];
  if (!item) return key;
  return item[lang] || item['en'] || key;
}

// Dynamic party name translation handler
const KNOWN_PARTIES: Record<string, { gu: string; hi: string; en: string }> = {
  'ભાવેશભાઈ પટેલ (Bhavesh Patel)': {
    gu: 'ભાવેશભાઈ પટેલ',
    hi: 'भावेश पटेल',
    en: 'Bhavesh Patel',
  },
  'ભાવેશભાઈ પટેલ': {
    gu: 'ભાવેશભાઈ પટેલ',
    hi: 'भावेश पटेल',
    en: 'Bhavesh Patel',
  },
  'કીર્તિભાઈ મહેતા (Kirti Mehta)': {
    gu: 'કીર્તિભાઈ મહેતા',
    hi: 'कीर्ति मेहता',
    en: 'Kirti Mehta',
  },
  'કીર્તિભાઈ મહેતા': {
    gu: 'કીર્તિભાઈ મહેતા',
    hi: 'कीર્ति मेहता',
    en: 'Kirti Mehta',
  },
  'સંજય ટેડ્રિંગ (Sanjay Trading Co)': {
    gu: 'સંજય ટ્રેડિંગ કંપની',
    hi: 'संजय ट्रेडिंग कंपनी',
    en: 'Sanjay Trading Co',
  },
  'સંજય ટેડ્રિંગ': {
    gu: 'સંજય ટ્રેડિંગ',
    hi: 'संजय ट्रेडिंग',
    en: 'Sanjay Trading Co',
  },
};

export function formatPartyName(name: string, lang: AppLanguage): string {
  if (!name) return '';
  const match = KNOWN_PARTIES[name.trim()];
  if (match) {
    return match[lang] || match['en'] || name;
  }

  // If name has format "Gujarati Name (English Name)"
  const bracketMatch = name.match(/^(.*?)\s*\((.*?)\)$/);
  if (bracketMatch) {
    const guPart = bracketMatch[1].trim();
    const enPart = bracketMatch[2].trim();
    if (lang === 'en') return enPart;
    if (lang === 'gu') return guPart;
    return guPart; // Hindi or fallback
  }

  return name;
}

// Dynamic description translation handler
const KNOWN_DESCRIPTIONS: Record<string, { gu: string; hi: string; en: string }> = {
  'પ્યોર સિલ્ક સાડી 40 નંગ - બિલ #1042': {
    gu: 'પ્યોર સિલ્ક સાડી 40 નંગ - બિલ #1042',
    hi: 'प्योर सिल्क साड़ी 40 नग - बिल #1042',
    en: 'Pure Silk Sarees (40 pcs) - Bill #1042',
  },
  'કોટન પ્રિન્ટેડ કુર્તી લોટ - બિલ #1089': {
    gu: 'કોટન પ્રિન્ટેડ કુર્તી લોટ - બિલ #1089',
    hi: 'कॉटन प्रिंटेड कुर्ती लॉट - बिल #1089',
    en: 'Cotton Printed Kurti Lot - Bill #1089',
  },
  'પેકિંગ બોક્સ એડવાન્સ ચુકવણી': {
    gu: 'પેકિંગ બોક્સ એડવાન્સ ચુકવણી',
    hi: 'पैकिंग बॉक्स अग्रिम भुगतान',
    en: 'Packing Boxes Advance Payment',
  },
};

export function formatDescription(desc: string, lang: AppLanguage): string {
  if (!desc) return '';
  const match = KNOWN_DESCRIPTIONS[desc.trim()];
  if (match) {
    return match[lang] || match['en'] || desc;
  }
  return desc;
}

// Dynamic notes translation handler
const KNOWN_NOTES: Record<string, { gu: string; hi: string; en: string }> = {
  'સુરત સાડી સપ્લાય - દર મહિને 10 તારીખે હિસાબ': {
    gu: 'સુરત સાડી સપ્લાય - દર મહિને 10 તારીખે હિસાબ',
    hi: 'सूरत साड़ी आपूर्ति - मासिक 10 तारीख को हिसाब',
    en: 'Surat Saree Supply - Monthly settlement on 10th',
  },
  'અમદાવાદ હોલસેલ - કોટન ડ્રેસ મટીરીયલ': {
    gu: 'અમદાવાદ હોલસેલ - કોટન ડ્રેસ મટીરીયલ',
    hi: 'अहमदाबाद थोक - कॉटन ड्रेस मटेरियल',
    en: 'Ahmedabad Wholesale - Cotton dress materials',
  },
  'રાજકોટ એજન્સી': {
    gu: 'રાજકોટ એજન્સી',
    hi: 'राजकोट एजेंसी',
    en: 'Rajkot Agency',
  },
};

export function formatNotes(notes: string, lang: AppLanguage): string {
  if (!notes) return '';
  const match = KNOWN_NOTES[notes.trim()];
  if (match) {
    return match[lang] || match['en'] || notes;
  }
  return notes;
}
