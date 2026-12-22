import {
  convertIndicText,
  getCachedTranslation,
  googleTransliterate,
  googleTranslate,
  subscribeTranslationCache,
} from './googleTranslateService';

export type AppLanguage = 'gu' | 'hi' | 'en';

/**
 * Extracts crisp, grapheme-safe avatar initials so Gujarati/Hindi conjuncts
 * (e.g. "પ્રવિણભાઈ" -> "પ્ર", never broken half-letter "પ્") render cleanly.
 */
export function getAvatarInitials(name: string, maxGraphemes = 1): string {
  const clean = (name || '').trim();
  if (!clean) return 'P';

  try {
    const SegmenterCtor = (Intl as any).Segmenter;
    if (typeof SegmenterCtor === 'function') {
      const seg = new SegmenterCtor(undefined, { granularity: 'grapheme' });
      const words = clean.split(/\s+/).filter(Boolean);
      if (maxGraphemes >= 2 && words.length >= 2) {
        const first = Array.from(seg.segment(words[0]), (s: any) => s.segment)[0] || '';
        const second = Array.from(seg.segment(words[1]), (s: any) => s.segment)[0] || '';
        return `${first}${second}`.toUpperCase();
      }
      const graphemes = Array.from(seg.segment(clean), (s: any) => s.segment);
      return graphemes.slice(0, maxGraphemes).join('').toUpperCase();
    }
  } catch {
    // Fallback below
  }

  // Regex fallback for Indic conjuncts (consonant + halant + consonant + optional matra)
  const firstWord = clean.split(/\s+/)[0] || clean;
  const match = firstWord.match(/^[\u0A80-\u0AFF\u0900-\u097F](?:[\u0ACD\u094D][\u0A80-\u0AFF\u0900-\u097F])*[\u0ABE-\u0ACC\u093E-\u094C\u0A81-\u0A83\u0901-\u0903]?/);
  if (match) return match[0];
  return firstWord.slice(0, maxGraphemes).toUpperCase();
}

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
  addDueEntry: { gu: 'નવો હિસાબ ઉમેરો', hi: 'नया हिसाब जोड़ें', en: 'Add Due Entry' },
  addParty: { gu: 'નવા ગ્રાહક ઉમેરો', hi: 'नई पार्टी जोड़ें', en: 'Add Party' },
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

export function loc(lang: AppLanguage | undefined, gu: string, hi: string, en: string): string {
  if (lang === 'hi') return hi;
  if (lang === 'en') return en;
  return gu;
}

// =========================================================================
// Real-time Bidirectional Name & Text Transliteration Engine
// =========================================================================

// Comprehensive bidirectional dictionary for Gujarati, Hindi, and English names & locations
const COMMON_INDIC_DICTIONARY: Record<string, { gu: string; hi: string; en: string }> = {
  // Common customer & business names
  naman: { gu: 'નમન', hi: 'नमन', en: 'Naman' },
  vishal: { gu: 'વિશાલ', hi: 'विशाल', en: 'Vishal' },
  bhavesh: { gu: 'ભાવેશ', hi: 'भावेश', en: 'Bhavesh' },
  bhaveshbhai: { gu: 'ભાવેશભાઈ', hi: 'भावेशभाई', en: 'Bhaveshbhai' },
  kirti: { gu: 'કીર્તિ', hi: 'कीर्ति', en: 'Kirti' },
  kirtibhai: { gu: 'કીર્તિભાઈ', hi: 'कीर्तिभाई', en: 'Kirtibhai' },
  sanjay: { gu: 'સંજય', hi: 'संजय', en: 'Sanjay' },
  rajesh: { gu: 'રાજેશ', hi: 'રાજેશ', en: 'Rajesh' },
  rajeshbhai: { gu: 'રાજેશભાઈ', hi: 'રાજેશભાઈ', en: 'Rajeshbhai' },
  rahul: { gu: 'રાહુલ', hi: 'राहुल', en: 'Rahul' },
  rahulbhai: { gu: 'રાહુલભાઈ', hi: 'राहुलभाई', en: 'Rahulbhai' },
  amit: { gu: 'અમિત', hi: 'अमित', en: 'Amit' },
  amitbhai: { gu: 'અમિતભાઈ', hi: 'अमितभाई', en: 'Amitbhai' },
  mahesh: { gu: 'મહેશ', hi: 'महेश', en: 'Mahesh' },
  maheshbhai: { gu: 'મહેશભાઈ', hi: 'महेशभाई', en: 'Maheshbhai' },
  suresh: { gu: 'સુરેશ', hi: 'सुरेश', en: 'Suresh' },
  sureshbhai: { gu: 'સુરેશભાઈ', hi: 'सुरेशभाई', en: 'Sureshbhai' },
  ramesh: { gu: 'રમેશ', hi: 'रमेश', en: 'Ramesh' },
  rameshbhai: { gu: 'રમેશભાઈ', hi: 'रमेशभाई', en: 'Rameshbhai' },
  dinesh: { gu: 'દિનેશ', hi: 'दिनेश', en: 'Dinesh' },
  dineshbhai: { gu: 'દિનેશભાઈ', hi: 'दिनेशभाई', en: 'Dineshbhai' },
  naresh: { gu: 'નરેશ', hi: 'नरेश', en: 'Naresh' },
  nareshbhai: { gu: 'નરેશભાઈ', hi: 'नरेशभाई', en: 'Nareshbhai' },
  hitesh: { gu: 'હિતેશ', hi: 'हितेश', en: 'Hitesh' },
  hiteshbhai: { gu: 'હિતેશભાઈ', hi: 'हितेशभाई', en: 'Hiteshbhai' },
  kamlesh: { gu: 'કમલેશ', hi: 'कमलेश', en: 'Kamlesh' },
  kamleshbhai: { gu: 'કમલેશભાઈ', hi: 'कमलेशभाई', en: 'Kamleshbhai' },
  jagdish: { gu: 'જગદીશ', hi: 'जगदीश', en: 'Jagdish' },
  jagdishbhai: { gu: 'જગદીશભાઈ', hi: 'जगदीशभाई', en: 'Jagdishbhai' },
  dharmesh: { gu: 'ધર્મેશ', hi: 'धर्मेश', en: 'Dharmesh' },
  dharmeshbhai: { gu: 'ધર્મેશભાઈ', hi: 'धर्मेशभाई', en: 'Dharmeshbhai' },
  mukesh: { gu: 'મુકેશ', hi: 'मुकेश', en: 'Mukesh' },
  mukeshbhai: { gu: 'મુકેશભાઈ', hi: 'મુકેશભાઈ', en: 'Mukeshbhai' },
  paresh: { gu: 'પરેશ', hi: 'પરेश', en: 'Paresh' },
  pareshbhai: { gu: 'પરેશભાઈ', hi: 'પરેશભાઈ', en: 'Pareshbhai' },
  harish: { gu: 'હરીશ', hi: 'हरीश', en: 'Harish' },
  harishbhai: { gu: 'હરીશભાઈ', hi: 'હરીશભાઈ', en: 'Harishbhai' },
  kishan: { gu: 'કિશન', hi: 'किशन', en: 'Kishan' },
  kishanbhai: { gu: 'કિશનભાઈ', hi: 'किशनभाई', en: 'Kishanbhai' },
  kishor: { gu: 'કિશોર', hi: 'किशोर', en: 'Kishor' },
  kishorbhai: { gu: 'કિશોરભાઈ', hi: 'किशोरभाई', en: 'Kishorbhai' },
  pramukh: { gu: 'પ્રમુખ', hi: 'प्रमुख', en: 'Pramukh' },
  pramukhbhai: { gu: 'પ્રમુખભાઈ', hi: 'प्रमुखभाई', en: 'Pramukhbhai' },
  manoj: { gu: 'મનોજ', hi: 'मनोज', en: 'Manoj' },
  manojbhai: { gu: 'મનોજભાઈ', hi: 'मनोजभाई', en: 'Manojbhai' },
  vijay: { gu: 'વિજય', hi: 'विजय', en: 'Vijay' },
  vijaybhai: { gu: 'વિજયભાઈ', hi: 'विजयभाई', en: 'Vijaybhai' },
  ajay: { gu: 'અજય', hi: 'अजय', en: 'Ajay' },
  ajaybhai: { gu: 'અજયભાઈ', hi: 'अजयभाई', en: 'Ajaybhai' },
  jay: { gu: 'જય', hi: 'जय', en: 'Jay' },
  jaybhai: { gu: 'જયભાઈ', hi: 'जयभाई', en: 'Jaybhai' },
  deepak: { gu: 'દીપક', hi: 'दीपक', en: 'Deepak' },
  hardik: { gu: 'હાર્દિક', hi: 'हार्दिक', en: 'Hardik' },
  chirag: { gu: 'ચિરાગ', hi: 'चिराग', en: 'Chirag' },
  bhavin: { gu: 'ભાવિન', hi: 'भाविन', en: 'Bhavin' },
  nikhil: { gu: 'નિખિલ', hi: 'निखिल', en: 'Nikhil' },
  krunal: { gu: 'કૃણાલ', hi: 'कृणाल', en: 'Krunal' },
  piyush: { gu: 'પીયૂષ', hi: 'पीयूष', en: 'Piyush' },
  chetan: { gu: 'ચેતન', hi: 'चेतन', en: 'Chetan' },
  ashok: { gu: 'અશોક', hi: 'अशोक', en: 'Ashok' },
  bharat: { gu: 'ભરત', hi: 'भरत', en: 'Bharat' },
  anil: { gu: 'અનિલ', hi: 'अनिल', en: 'Anil' },
  sunil: { gu: 'સુનિલ', hi: 'सुनील', en: 'Sunil' },
  pankaj: { gu: 'પંકજ', hi: 'पंकज', en: 'Pankaj' },
  rohit: { gu: 'રોહિત', hi: 'रोहित', en: 'Rohit' },
  sachin: { gu: 'સચિન', hi: 'सचिन', en: 'Sachin' },
  parth: { gu: 'પાર્થ', hi: 'पार्थ', en: 'Parth' },
  dhruv: { gu: 'ધ્રુવ', hi: 'ध्रुव', en: 'Dhruv' },
  om: { gu: 'ઓમ', hi: 'ओम', en: 'Om' },
  karan: { gu: 'કરણ', hi: 'करण', en: 'Karan' },
  manan: { gu: 'મનન', hi: 'मनन', en: 'Manan' },
  nayan: { gu: 'નયન', hi: 'नयन', en: 'Nayan' },
  chaman: { gu: 'ચમન', hi: 'चमन', en: 'Chaman' },
  chintan: { gu: 'ચિંતન', hi: 'चिंतन', en: 'Chintan' },
  meet: { gu: 'મીત', hi: 'मीत', en: 'Meet' },
  harsh: { gu: 'હર્ષ', hi: 'हर्ष', en: 'Harsh' },
  shyam: { gu: 'શ્યામ', hi: 'श्याम', en: 'Shyam' },
  krishna: { gu: 'કૃષ્ણ', hi: 'कृष्ण', en: 'Krishna' },
  ram: { gu: 'રામ', hi: 'राम', en: 'Ram' },
  ganesh: { gu: 'ગણેશ', hi: 'गणेश', en: 'Ganesh' },
  shree: { gu: 'શ્રી', hi: 'श्री', en: 'Shree' },
  shri: { gu: 'શ્રી', hi: 'श्री', en: 'Shri' },

  // Prajapati & Indic Names (Requested Indian transliteration)
  prajapati: { gu: 'પ્રજાપતિ', hi: 'प्रजापति', en: 'Prajapati' },
  prajapatis: { gu: 'પ્રજાપતિ', hi: 'प्रजापति', en: 'Prajapati' },
  prajapatibhai: { gu: 'પ્રજાપતિભાઈ', hi: 'प्रजापतिभाई', en: 'Prajapatibhai' },
  prajapatiben: { gu: 'પ્રજાપતિબેન', hi: 'प्रजापतिબેન', en: 'Prajapatiben' },
  prajapatikumar: { gu: 'પ્રજાપતિકુમાર', hi: 'પ્રજાપતિકુમાર', en: 'Prajapatikumar' },
  pratap: { gu: 'પ્રતાપ', hi: 'प्रताप', en: 'Pratap' },
  pratapbhai: { gu: 'પ્રતાપભાઈ', hi: 'પ્રતાપભાઈ', en: 'Pratapbhai' },
  prakash: { gu: 'પ્રકાશ', hi: 'प्रकाश', en: 'Prakash' },
  prakashbhai: { gu: 'પ્રકાશભાઈ', hi: 'પ્રકાશભાઈ', en: 'Prakashbhai' },
  pradeep: { gu: 'પ્રદીપ', hi: 'प्रदीप', en: 'Pradeep' },
  pranav: { gu: 'પ્રણવ', hi: 'प्रणव', en: 'Pranav' },
  pratik: { gu: 'પ્રતીક', hi: 'प्रतीक', en: 'Pratik' },
  prashant: { gu: 'પ્રશાંત', hi: 'प्रशांत', en: 'Prashant' },
  pramod: { gu: 'પ્રમોદ', hi: 'प्रमोद', en: 'Pramod' },
  pravin: { gu: 'પ્રવીણ', hi: 'प्रवीण', en: 'Pravin' },
  pravinbhai: { gu: 'પ્રવીણભાઈ', hi: 'પ્રવીણભાઈ', en: 'Pravinbhai' },
  priti: { gu: 'પ્રીતિ', hi: 'प्रीति', en: 'Priti' },
  priya: { gu: 'પ્રિયા', hi: 'प्रिया', en: 'Priya' },
  priyanka: { gu: 'પ્રિયંકા', hi: 'प्रियंका', en: 'Priyanka' },
  prem: { gu: 'પ્રેમ', hi: 'प्रेम', en: 'Prem' },
  prerna: { gu: 'પ્રેરણા', hi: 'प्रेरणा', en: 'Prerna' },
  pratham: { gu: 'પ્રથમ', hi: 'प्रथम', en: 'Pratham' },

  // Surnames
  panchal: { gu: 'પંચાલ', hi: 'पंचाल', en: 'Panchal' },
  mistry: { gu: 'મિસ્ત્રી', hi: 'मिस्त्री', en: 'Mistry' },
  parmar: { gu: 'પરમાર', hi: 'परमार', en: 'Parmar' },
  makwana: { gu: 'મકવાણા', hi: 'मकवाणा', en: 'Makwana' },
  vaghela: { gu: 'વાઘેલા', hi: 'वाघेला', en: 'Vaghela' },
  thakkar: { gu: 'ઠક્કર', hi: 'ठक्कर', en: 'Thakkar' },
  thakor: { gu: 'ઠાકોર', hi: 'ठाकोर', en: 'Thakor' },
  chavda: { gu: 'ચાવડા', hi: 'चावड़ा', en: 'Chavda' },
  barot: { gu: 'બારોટ', hi: 'बारोट', en: 'Barot' },
  goswami: { gu: 'ગોસ્વામી', hi: 'गोस्वामी', en: 'Goswami' },
  darji: { gu: 'દરજી', hi: 'दर्जी', en: 'Darji' },
  khatri: { gu: 'ખત્રી', hi: 'खत्री', en: 'Khatri' },
  bhavsar: { gu: 'ભાવસાર', hi: 'भावसार', en: 'Bhavsar' },
  ghanchi: { gu: 'ઘાંચી', hi: 'घांची', en: 'Ghanchi' },
  patidar: { gu: 'પાટીદાર', hi: 'पाटीदार', en: 'Patidar' },
  kanbi: { gu: 'કણબી', hi: 'कणबी', en: 'Kanbi' },
  koli: { gu: 'કોળી', hi: 'कोली', en: 'Koli' },
  ahir: { gu: 'આહીર', hi: 'आहीर', en: 'Ahir' },
  rabari: { gu: 'રબારી', hi: 'रबारी', en: 'Rabari' },
  bharwad: { gu: 'ભરવાડ', hi: 'भरवाड़', en: 'Bharwad' },
  chudasama: { gu: 'ચુડાસમા', hi: 'चुड़ासमा', en: 'Chudasama' },
  sarvaiya: { gu: 'સરવૈયા', hi: 'सरवैया', en: 'Sarvaiya' },
  savaliya: { gu: 'સાવલિયા', hi: 'सावलिया', en: 'Savaliya' },
  sojitra: { gu: 'સોજીત્રા', hi: 'सोजीत्रा', en: 'Sojitra' },
  kaswala: { gu: 'કાસવાલા', hi: 'कासवाला', en: 'Kaswala' },
  godhani: { gu: 'ગોધાણી', hi: 'गोधानी', en: 'Godhani' },
  padhiyar: { gu: 'પઢીયાર', hi: 'पढियार', en: 'Padhiyar' },
  modi: { gu: 'મોદી', hi: 'मोदी', en: 'Modi' },
  gandhi: { gu: 'ગાંધી', hi: 'गांधी', en: 'Gandhi' },
  agarwal: { gu: 'અગ્રવાલ', hi: 'अग्रवाल', en: 'Agarwal' },
  agrawal: { gu: 'અગ્રવાલ', hi: 'अग्रवाल', en: 'Agrawal' },
  bansal: { gu: 'બંસલ', hi: 'बंसल', en: 'Bansal' },
  mittal: { gu: 'મિત્તલ', hi: 'मित्तल', en: 'Mittal' },
  singh: { gu: 'સિંહ', hi: 'सिंह', en: 'Singh' },
  singhania: { gu: 'સિંઘાનિયા', hi: 'सिंघानिया', en: 'Singhania' },
  jain: { gu: 'જૈન', hi: 'जैन', en: 'Jain' },
  chopra: { gu: 'ચોપરા', hi: 'चोपड़ा', en: 'Chopra' },
  malhotra: { gu: 'મલ્હોત્રા', hi: 'मल्होत्रा', en: 'Malhotra' },
  khanna: { gu: 'ખન્ના', hi: 'खन्ना', en: 'Khanna' },
  kapoor: { gu: 'કપૂર', hi: 'कपूर', en: 'Kapoor' },
  bajaj: { gu: 'બજાજ', hi: 'बजाज', en: 'Bajaj' },
  birla: { gu: 'બિરલા', hi: 'बिरला', en: 'Birla' },
  tata: { gu: 'ટાટા', hi: 'टाटा', en: 'Tata' },
  ambani: { gu: 'અંબાણી', hi: 'अंबानी', en: 'Ambani' },
  adani: { gu: 'અદાણી', hi: 'अदानी', en: 'Adani' },
  shekh: { gu: 'શેખ', hi: 'शेख', en: 'Shekh' },
  shaikh: { gu: 'શેખ', hi: 'શેખ', en: 'Shaikh' },
  pathan: { gu: 'પઠાણ', hi: 'पठान', en: 'Pathan' },
  qureshi: { gu: 'કુરેશી', hi: 'कुरैशी', en: 'Qureshi' },
  mansuri: { gu: 'મન્સૂરી', hi: 'मंसूरी', en: 'Mansuri' },
  ansari: { gu: 'અન્સારી', hi: 'अंसारी', en: 'Ansari' },
  mishra: { gu: 'મિશ્રા', hi: 'मिश्रा', en: 'Mishra' },
  pandey: { gu: 'પાંડે', hi: 'पांडे', en: 'Pandey' },
  tiwari: { gu: 'તિવારી', hi: 'તિવારી', en: 'Tiwari' },
  tripathi: { gu: 'ત્રિપાઠી', hi: 'त्रिपाठी', en: 'Tripathi' },
  dubey: { gu: 'દુબે', hi: 'दुबे', en: 'Dubey' },
  shukla: { gu: 'શુક્લા', hi: 'शुक्ला', en: 'Shukla' },
  yadav: { gu: 'યાદવ', hi: 'यादव', en: 'Yadav' },
  patel: { gu: 'પટેલ', hi: 'पटेल', en: 'Patel' },
  shah: { gu: 'શાહ', hi: 'शाह', en: 'Shah' },
  mehta: { gu: 'મહેતા', hi: 'मेहता', en: 'Mehta' },
  desai: { gu: 'દેસાઈ', hi: 'देसाई', en: 'Desai' },
  joshi: { gu: 'જોશી', hi: 'जोशी', en: 'Joshi' },
  pandya: { gu: 'પંડ્યા', hi: 'पंड्या', en: 'Pandya' },
  trivedi: { gu: 'ત્રિવેદી', hi: 'त्रिवेदी', en: 'Trivedi' },
  vyas: { gu: 'વ્યાસ', hi: 'व्यास', en: 'Vyas' },
  dave: { gu: 'દવે', hi: 'दवे', en: 'Dave' },
  sharma: { gu: 'શર્મા', hi: 'शर्मा', en: 'Sharma' },
  verma: { gu: 'વર્મા', hi: 'वर्मा', en: 'Verma' },
  gupta: { gu: 'ગુપ્તા', hi: 'गुप्ता', en: 'Gupta' },
  chauhan: { gu: 'ચૌહાણ', hi: 'चौहान', en: 'Chauhan' },
  jadeja: { gu: 'જાડેજા', hi: 'जाडेजा', en: 'Jadeja' },
  solanki: { gu: 'સોલંકી', hi: 'सोलंकी', en: 'Solanki' },
  gohil: { gu: 'ગોહિલ', hi: 'गोहिल', en: 'Gohil' },
  rathod: { gu: 'રાઠોડ', hi: 'राठौड़', en: 'Rathod' },
  soni: { gu: 'સોની', hi: 'સોની', en: 'Soni' },
  kuriya: { gu: 'કુરિયા', hi: 'कुरिया', en: 'Kuriya' },
  sutariya: { gu: 'સુતરિયા', hi: 'सुतरिया', en: 'Sutariya' },
  radadiya: { gu: 'રાદડિયા', hi: 'રાદડિયા', en: 'Radadiya' },
  gajera: { gu: 'ગજેરા', hi: 'गजेरा', en: 'Gajera' },
  moradiya: { gu: 'મોરડિયા', hi: 'मोरड़िया', en: 'Moradiya' },
  kakadiya: { gu: 'કાકડિયા', hi: 'काकड़िया', en: 'Kakadiya' },
  pansuriya: { gu: 'પાનસુરિયા', hi: 'पानसुरिया', en: 'Pansuriya' },
  dholakiya: { gu: 'ધોળકિયા', hi: 'ढोलकिया', en: 'Dholakiya' },
  kotadiya: { gu: 'કોટડિયા', hi: 'कोटड़िया', en: 'Kotadiya' },

  // Honorifics & Relations
  bhai: { gu: 'ભાઈ', hi: 'भाई', en: 'Bhai' },
  ben: { gu: 'બેન', hi: 'बेन', en: 'Ben' },
  kumar: { gu: 'કુમાર', hi: 'कुमार', en: 'Kumar' },
  lal: { gu: 'લાલ', hi: 'लाल', en: 'Lal' },
  chand: { gu: 'ચંદ', hi: 'चंद', en: 'Chand' },
  das: { gu: 'દાસ', hi: 'दास', en: 'Das' },
  prasad: { gu: 'પ્રસાદ', hi: 'પ્રસાદ', en: 'Prasad' },
  kant: { gu: 'કાંત', hi: 'कांत', en: 'Kant' },

  // Towns & Villages
  navalgadh: { gu: 'નવલગઢ', hi: 'नवलगढ़', en: 'Navalgadh' },
  surat: { gu: 'સુરત', hi: 'सूरत', en: 'Surat' },
  rajkot: { gu: 'રાજકોટ', hi: 'રાજકોટ', en: 'Rajkot' },
  ahmedabad: { gu: 'અમદાવાદ', hi: 'अहमदाबाद', en: 'Ahmedabad' },
  vadodara: { gu: 'વડોદરા', hi: 'वडोदरा', en: 'Vadodara' },
  bhavnagar: { gu: 'ભાવનગર', hi: 'भावनगर', en: 'Bhavnagar' },
  jamnagar: { gu: 'જામનગર', hi: 'जामनगर', en: 'Jamnagar' },
  gandhinagar: { gu: 'ગાંધીનગર', hi: 'गांधीनगर', en: 'Gandhinagar' },
  junagadh: { gu: 'જૂનાગઢ', hi: 'जूनागढ़', en: 'Junagadh' },
  morbi: { gu: 'મોરબી', hi: 'मोरबी', en: 'Morbi' },
  mehsana: { gu: 'મહેસાણા', hi: 'मेहसाणा', en: 'Mehsana' },
  anand: { gu: 'આણંદ', hi: 'आणंद', en: 'Anand' },
  bharuch: { gu: 'ભરૂચ', hi: 'भरूच', en: 'Bharuch' },
  valsad: { gu: 'વલસાડ', hi: 'वलसाड', en: 'Valsad' },
  navsari: { gu: 'નવસારી', hi: 'नवसारी', en: 'Navsari' },
  botad: { gu: 'બોટાદ', hi: 'बोटाद', en: 'Botad' },
  amreli: { gu: 'અમરેલી', hi: 'अमरेली', en: 'Amreli' },
  porbandar: { gu: 'પોરબંદર', hi: 'पोरबंदर', en: 'Porbandar' },
  palanpur: { gu: 'પાલનપુર', hi: 'पालनपुर', en: 'Palanpur' },

  // Business & Fabric Terms
  textiles: { gu: 'ટેક્સટાઇલ્સ', hi: 'टेक्सटाइल्स', en: 'Textiles' },
  textile: { gu: 'ટેક્સટાઇલ', hi: 'टेक्सटाइल', en: 'Textile' },
  fabrics: { gu: 'ફેબ્રિક્સ', hi: 'फैब्रिक्स', en: 'Fabrics' },
  fabric: { gu: 'ફેબ્રિક', hi: 'फैब्रिक', en: 'Fabric' },
  trading: { gu: 'ટ્રેડિંગ', hi: 'ટ્રેડિંગ', en: 'Trading' },
  traders: { gu: 'ટ્રેડર્સ', hi: 'ટ્રેડર્સ', en: 'Traders' },
  agency: { gu: 'એજન્સી', hi: 'एजेंसी', en: 'Agency' },
  enterprises: { gu: 'એન્ટરપ્રાઇઝિસ', hi: 'एंटरप्राइजेज', en: 'Enterprises' },
  collection: { gu: 'કલેક્શન', hi: 'કલેક્શન', en: 'Collection' },
  fashion: { gu: 'ફેશન', hi: 'फैशन', en: 'Fashion' },
  creation: { gu: 'ક્રિએશન', hi: 'ક્રિએશન', en: 'Creation' },
  saree: { gu: 'સાડી', hi: 'સાડી', en: 'Saree' },
  sarees: { gu: 'સાડીઓ', hi: 'સાડીઓ', en: 'Sarees' },
  dress: { gu: 'ડ્રેસ', hi: 'ડ્રેસ', en: 'Dress' },
  kurti: { gu: 'કુર્તી', hi: 'कुर्ती', en: 'Kurti' },
  kurtis: { gu: 'કુર્તીઓ', hi: 'कुर्तियां', en: 'Kurtis' },
  cotton: { gu: 'કોટન', hi: 'कॉटन', en: 'Cotton' },
  silk: { gu: 'સિલ્ક', hi: 'सिल्क', en: 'Silk' },
  prints: { gu: 'પ્રિન્ટ્સ', hi: 'प्रिंट्स', en: 'Prints' },
  mill: { gu: 'મિલ', hi: 'मिल', en: 'Mill' },
  mills: { gu: 'મિલ્સ', hi: 'मिल्स', en: 'Mills' },
  co: { gu: 'કંપની', hi: 'कंपनी', en: 'Co' },
  company: { gu: 'કંપની', hi: 'कंपनी', en: 'Company' },
};

// Build reverse dictionary indexed by Gujarati, Hindi, and English values
const REVERSE_LOOKUP = new Map<string, { gu: string; hi: string; en: string }>();
Object.values(COMMON_INDIC_DICTIONARY).forEach(entry => {
  REVERSE_LOOKUP.set(entry.gu.toLowerCase(), entry);
  REVERSE_LOOKUP.set(entry.hi.toLowerCase(), entry);
  REVERSE_LOOKUP.set(entry.en.toLowerCase(), entry);
});

// Standard Indian compound suffixes (e.g. Sureshbhai -> Suresh + bhai, Prajapatibhai -> Prajapati + bhai)
const INDIAN_COMPOUND_SUFFIXES: Array<[string, { gu: string; hi: string }]> = [
  ['bhai', { gu: 'ભાઈ', hi: 'भाई' }],
  ['ben', { gu: 'બેન', hi: 'बेन' }],
  ['kumar', { gu: 'કુમાર', hi: 'कुमार' }],
  ['prasad', { gu: 'પ્રસાદ', hi: 'प्रसाद' }],
  ['chand', { gu: 'ચંદ', hi: 'चंद' }],
  ['kant', { gu: 'કાંત', hi: 'कांत' }],
  ['lal', { gu: 'લાલ', hi: 'लाल' }],
  ['das', { gu: 'દાસ', hi: 'दास' }],
  ['pati', { gu: 'પતિ', hi: 'पति' }],
  ['nath', { gu: 'નાથ', hi: 'नाथ' }],
  ['dev', { gu: 'દેવ', hi: 'देव' }],
  ['wala', { gu: 'વાલા', hi: 'वाला' }],
  ['wali', { gu: 'વાલી', hi: 'वाली' }],
  ['ji', { gu: 'જી', hi: 'जी' }],
];

// Indic Conjuncts & Digraphs for accurate English -> Gujarati/Hindi phonetic mapping
const INDIC_CONJUNCTS: Array<[string, { gu: string; hi: string }]> = [
  // Pra / Pri / Pro / Pre (e.g. Prajapati, Pramukh, Pratham, Pradeep, Prakash)
  ['prai', { gu: 'પ્રૈ', hi: 'प्रै' }],
  ['prau', { gu: 'પ્રૌ', hi: 'प्रौ' }],
  ['pree', { gu: 'પ્રી', hi: 'प्री' }],
  ['proo', { gu: 'પ્રૂ', hi: 'प्रू' }],
  ['pri', { gu: 'પ્રિ', hi: 'प्रि' }],
  ['pru', { gu: 'પ્રુ', hi: 'प्रु' }],
  ['pre', { gu: 'પ્રે', hi: 'प्रे' }],
  ['pro', { gu: 'પ્રો', hi: 'प्रो' }],
  ['pra', { gu: 'પ્ર', hi: 'प्र' }],
  ['pr', { gu: 'પ્ર', hi: 'प्र' }],

  // Tra / Tri / Tro (e.g. Trivedi, Tripathi)
  ['trai', { gu: 'ત્રૈ', hi: 'त्रै' }],
  ['trau', { gu: 'ત્રૌ', hi: 'त्रौ' }],
  ['tree', { gu: 'ત્રી', hi: 'त्री' }],
  ['tri', { gu: 'ત્રિ', hi: 'त्रि' }],
  ['tru', { gu: 'ત્રુ', hi: 'त्रु' }],
  ['tre', { gu: 'ત્રે', hi: 'त्रे' }],
  ['tro', { gu: 'ત્રો', hi: 'त्रो' }],
  ['tra', { gu: 'ત્ર', hi: 'त्र' }],
  ['tr', { gu: 'ત્ર', hi: 'त्र' }],

  // Kra / Kri (e.g. Krishna, Krunal)
  ['kree', { gu: 'ક્રી', hi: 'क्री' }],
  ['kri', { gu: 'કૃ', hi: 'कृ' }],
  ['kra', { gu: 'ક્ર', hi: 'क्र' }],
  ['kru', { gu: 'ક્રુ', hi: 'क्रु' }],
  ['kre', { gu: 'ક્રે', hi: 'क्रे' }],
  ['kro', { gu: 'ક્રો', hi: 'क्रो' }],
  ['kr', { gu: 'ક્ર', hi: 'क्र' }],

  // Gra / Gri
  ['gree', { gu: 'ગ્રી', hi: 'ग्री' }],
  ['gri', { gu: 'ગૃ', hi: 'गृ' }],
  ['gra', { gu: 'ગ્ર', hi: 'ग्र' }],
  ['gru', { gu: 'ગ્રુ', hi: 'ग्रु' }],
  ['gre', { gu: 'ગ્રે', hi: 'ग्रे' }],
  ['gro', { gu: 'ગ્રો', hi: 'ग्रो' }],
  ['gr', { gu: 'ગ્ર', hi: 'ग्र' }],

  // Dra / Dri
  ['dree', { gu: 'દ્રી', hi: 'द्री' }],
  ['dri', { gu: 'દ્રિ', hi: 'द्रि' }],
  ['dra', { gu: 'દ્ર', hi: 'द्र' }],
  ['dru', { gu: 'દ્રુ', hi: 'द्रु' }],
  ['dre', { gu: 'દ્રે', hi: 'द्रे' }],
  ['dro', { gu: 'દ્રો', hi: 'द्रो' }],
  ['dr', { gu: 'દ્ર', hi: 'द्र' }],

  // Bra / Bri
  ['bree', { gu: 'બ્રી', hi: 'ब्री' }],
  ['bri', { gu: 'બ્રિ', hi: 'ब्रि' }],
  ['bra', { gu: 'બ્ર', hi: 'ब्र' }],
  ['bru', { gu: 'બ્રુ', hi: 'ब्रु' }],
  ['bre', { gu: 'બ્રે', hi: 'ब्रे' }],
  ['bro', { gu: 'બ્રો', hi: 'ब्रो' }],
  ['br', { gu: 'બ્ર', hi: 'ब्र' }],
  ['bhra', { gu: 'ભ્ર', hi: 'भ्र' }],
  ['fra', { gu: 'ફ્ર', hi: 'फ्र' }],
  ['vra', { gu: 'વ્ર', hi: 'व्र' }],
  ['vri', { gu: 'વૃ', hi: 'वृ' }],

  // Shr / Shree
  ['shree', { gu: 'શ્રી', hi: 'श्री' }],
  ['shri', { gu: 'શ્રી', hi: 'श्री' }],
  ['shra', { gu: 'શ્ર', hi: 'श्र' }],
  ['shru', { gu: 'શ્રુ', hi: 'श्रु' }],

  // Str / Sta
  ['stra', { gu: 'સ્ત્ર', hi: 'स्त्र' }],
  ['stri', { gu: 'સ્ત્રિ', hi: 'स्त्रि' }],
  ['stee', { gu: 'સ્તી', hi: 'स्ती' }],
  ['sti', { gu: 'સ્તિ', hi: 'स्ति' }],
  ['stu', { gu: 'સ્તુ', hi: 'स्तु' }],
  ['ste', { gu: 'સ્તે', hi: 'स्ते' }],
  ['sto', { gu: 'સ્તો', hi: 'स्तो' }],
  ['sta', { gu: 'સ્ત', hi: 'स्त' }],
  ['st', { gu: 'સ્ત', hi: 'स्त' }],

  // S-clusters
  ['spa', { gu: 'સ્પ', hi: 'स्प' }],
  ['ska', { gu: 'સ્ક', hi: 'स्क' }],
  ['smi', { gu: 'સ્મિ', hi: 'स्मि' }],
  ['sma', { gu: 'સ્મ', hi: 'स्म' }],
  ['sna', { gu: 'સ્ન', hi: 'स्न' }],
  ['swa', { gu: 'સ્વ', hi: 'स्व' }],
  ['sw', { gu: 'સ્વ', hi: 'स्व' }],

  // Y-clusters (Vyas, Dhyan, etc.)
  ['vya', { gu: 'વ્ય', hi: 'व्य' }],
  ['vy', { gu: 'વ્ય', hi: 'व्य' }],
  ['dya', { gu: 'દ્ય', hi: 'द्य' }],
  ['tya', { gu: 'ત્ય', hi: 'त्य' }],
  ['mya', { gu: 'મ્ય', hi: 'म्य' }],
  ['pya', { gu: 'પ્ય', hi: 'प्य' }],
  ['kya', { gu: 'ક્ય', hi: 'क्य' }],
  ['hya', { gu: 'હ્ય', hi: 'ह्य' }],
  ['rya', { gu: 'ર્ય', hi: 'र्य' }],
  ['dhya', { gu: 'ધ્ય', hi: 'ध्य' }],
  ['shya', { gu: 'શ્ય', hi: 'श्य' }],
  ['jya', { gu: 'જ્ય', hi: 'ज्य' }],
  ['nya', { gu: 'ન્ય', hi: 'न्य' }],
  ['ndra', { gu: 'ન્દ્ર', hi: 'न्द्र' }],
  ['ntra', { gu: 'ન્ત્ર', hi: 'न्त्र' }],

  // Ksh / Gya / Chh
  ['ksha', { gu: 'ક્ષ', hi: 'क्ष' }],
  ['kshi', { gu: 'ક્ષિ', hi: 'क्षि' }],
  ['kshu', { gu: 'ક્ષુ', hi: 'क्षु' }],
  ['kshe', { gu: 'ક્ષે', hi: 'क्षे' }],
  ['ksho', { gu: 'ક્ષો', hi: 'क्षो' }],
  ['ksh', { gu: 'ક્ષ', hi: 'क्ष' }],
  ['gya', { gu: 'જ્ઞ', hi: 'ज्ञ' }],
  ['gna', { gu: 'જ્ઞ', hi: 'ज्ञ' }],
  ['chha', { gu: 'છ', hi: 'छ' }],
  ['chh', { gu: 'છ', hi: 'छ' }],

  // Consonant Digraphs
  ['kh', { gu: 'ખ', hi: 'ख' }],
  ['gh', { gu: 'ઘ', hi: 'घ' }],
  ['ch', { gu: 'ચ', hi: 'च' }],
  ['jh', { gu: 'ઝ', hi: 'झ' }],
  ['th', { gu: 'થ', hi: 'थ' }],
  ['dh', { gu: 'ધ', hi: 'ध' }],
  ['ph', { gu: 'ફ', hi: 'फ' }],
  ['bh', { gu: 'ભ', hi: 'भ' }],
  ['shh', { gu: 'ષ', hi: 'ष' }],
  ['sh', { gu: 'શ', hi: 'श' }],
  ['wh', { gu: 'વ', hi: 'व' }],
  ['zh', { gu: 'ઝ', hi: 'ज़' }],
];

// Single Consonants for English -> Indic
const SINGLE_CONSONANTS: Record<string, { gu: string; hi: string }> = {
  k: { gu: 'ક', hi: 'क' },
  g: { gu: 'ગ', hi: 'ग' },
  c: { gu: 'ક', hi: 'क' },
  j: { gu: 'જ', hi: 'ज' },
  z: { gu: 'ઝ', hi: 'ज़' },
  t: { gu: 'ત', hi: 'त' },
  d: { gu: 'દ', hi: 'द' },
  n: { gu: 'ન', hi: 'न' },
  p: { gu: 'પ', hi: 'प' },
  f: { gu: 'ફ', hi: 'फ़' },
  b: { gu: 'બ', hi: 'ब' },
  m: { gu: 'મ', hi: 'म' },
  y: { gu: 'ય', hi: 'य' },
  r: { gu: 'ર', hi: 'र' },
  l: { gu: 'લ', hi: 'ल' },
  v: { gu: 'વ', hi: 'व' },
  w: { gu: 'વ', hi: 'व' },
  s: { gu: 'સ', hi: 'स' },
  h: { gu: 'હ', hi: 'ह' },
  x: { gu: 'ક્ષ', hi: 'क्ष' },
  q: { gu: 'ક', hi: 'क' },
};

// Convert Devanagari to Gujarati (1-to-1 Unicode block shift)
export function convertDevanagariToGujarati(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0900 && code <= 0x097F) {
      result += String.fromCharCode(code + 0x0180);
    } else {
      result += text[i];
    }
  }
  return result;
}

// Convert Gujarati to Devanagari (1-to-1 Unicode block shift)
export function convertGujaratiToDevanagari(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 0x0A80 && code <= 0x0AFF) {
      result += String.fromCharCode(code - 0x0180);
    } else {
      result += text[i];
    }
  }
  return result;
}

// Transliterate English word to Indic (Gujarati or Hindi) phonetically
function transliterateWordToIndic(rawWord: string, lang: 'gu' | 'hi'): string {
  const word = rawWord.toLowerCase();
  
  // 1. Direct dictionary match
  const directMatch = COMMON_INDIC_DICTIONARY[word] || REVERSE_LOOKUP.get(word);
  if (directMatch) {
    return directMatch[lang];
  }

  // 2. Compound Suffix matching (e.g. Sureshbhai -> Suresh + bhai, Prajapatibhai -> Prajapati + bhai)
  for (const [suffix, translit] of INDIAN_COMPOUND_SUFFIXES) {
    if (word.endsWith(suffix) && word.length > suffix.length + 2) {
      const stem = word.slice(0, word.length - suffix.length);
      const stemTrans = transliterateWordToIndic(stem, lang);
      return stemTrans + translit[lang];
    }
  }

  // 3. Phonetic token traversal
  let i = 0;
  let out = '';
  let prevWasConsonant = false;

  while (i < word.length) {
    const sub4 = word.slice(i, i + 4);
    const sub3 = word.slice(i, i + 3);
    const sub2 = word.slice(i, i + 2);
    const sub1 = word[i];

    // Explicit check for 'bhai' token to never turn into 'ભૈ'
    if (sub4 === 'bhai') {
      out += lang === 'gu' ? 'ભાઈ' : 'भाई';
      i += 4;
      prevWasConsonant = false;
      continue;
    }

    // Dependent vowel matras if following a consonant
    if (prevWasConsonant) {
      if (sub3 === 'aee' || sub3 === 'aai') {
        out += lang === 'gu' ? 'ાઈ' : 'ाई';
        i += 3;
        prevWasConsonant = false;
        continue;
      }
      if (sub2 === 'ai') {
        out += lang === 'gu' ? 'ૈ' : 'ै';
        i += 2;
        prevWasConsonant = false;
        continue;
      }
      if (sub2 === 'au') {
        out += lang === 'gu' ? 'ૌ' : 'ौ';
        i += 2;
        prevWasConsonant = false;
        continue;
      }
      if (sub2 === 'ee') {
        out += lang === 'gu' ? 'ી' : 'ी';
        i += 2;
        prevWasConsonant = false;
        continue;
      }
      if (sub2 === 'oo') {
        out += lang === 'gu' ? 'ૂ' : 'ू';
        i += 2;
        prevWasConsonant = false;
        continue;
      }
      if (sub2 === 'aa') {
        out += lang === 'gu' ? 'ા' : 'ा';
        i += 2;
        prevWasConsonant = false;
        continue;
      }
      if (sub1 === 'a') {
        // If at the end of a word of length >= 3, add matra 'ા' (e.g., "sharma" -> "શર્મા")
        if (i === word.length - 1 && word.length > 2) {
          out += lang === 'gu' ? 'ા' : 'ा';
        }
        i += 1;
        prevWasConsonant = false;
        continue;
      }
      if (sub1 === 'i') {
        out += lang === 'gu' ? 'િ' : 'ि';
        i += 1;
        prevWasConsonant = false;
        continue;
      }
      if (sub1 === 'u') {
        out += lang === 'gu' ? 'ુ' : 'ु';
        i += 1;
        prevWasConsonant = false;
        continue;
      }
      if (sub1 === 'e') {
        out += lang === 'gu' ? 'ે' : 'े';
        i += 1;
        prevWasConsonant = false;
        continue;
      }
      if (sub1 === 'o') {
        out += lang === 'gu' ? 'ો' : 'ो';
        i += 1;
        prevWasConsonant = false;
        continue;
      }
    }

    // Standalone vowels (at start of word or after another vowel)
    if (sub2 === 'aa') {
      out += lang === 'gu' ? 'આ' : 'आ';
      i += 2;
      prevWasConsonant = false;
      continue;
    }
    if (sub2 === 'ee') {
      out += lang === 'gu' ? 'ઈ' : 'ई';
      i += 2;
      prevWasConsonant = false;
      continue;
    }
    if (sub2 === 'oo') {
      out += lang === 'gu' ? 'ઊ' : 'ऊ';
      i += 2;
      prevWasConsonant = false;
      continue;
    }
    if (sub2 === 'ai') {
      out += lang === 'gu' ? 'ઐ' : 'ऐ';
      i += 2;
      prevWasConsonant = false;
      continue;
    }
    if (sub2 === 'au') {
      out += lang === 'gu' ? 'ઔ' : 'औ';
      i += 2;
      prevWasConsonant = false;
      continue;
    }
    if (sub1 === 'a') {
      out += lang === 'gu' ? 'અ' : 'अ';
      i += 1;
      prevWasConsonant = false;
      continue;
    }
    if (sub1 === 'i') {
      out += lang === 'gu' ? 'ઇ' : 'इ';
      i += 1;
      prevWasConsonant = false;
      continue;
    }
    if (sub1 === 'u') {
      out += lang === 'gu' ? 'ઉ' : 'उ';
      i += 1;
      prevWasConsonant = false;
      continue;
    }
    if (sub1 === 'e') {
      out += lang === 'gu' ? 'એ' : 'ए';
      i += 1;
      prevWasConsonant = false;
      continue;
    }
    if (sub1 === 'o') {
      out += lang === 'gu' ? 'ઓ' : 'ओ';
      i += 1;
      prevWasConsonant = false;
      continue;
    }

    // Indic Conjuncts & Digraphs
    const matchedConjunct = INDIC_CONJUNCTS.find(([d]) => word.startsWith(d, i));
    if (matchedConjunct) {
      out += matchedConjunct[1][lang];
      i += matchedConjunct[0].length;
      prevWasConsonant = true;
      continue;
    }

    // Single Consonants
    const matchedSingle = SINGLE_CONSONANTS[sub1];
    if (matchedSingle) {
      out += matchedSingle[lang];
      i += 1;
      prevWasConsonant = true;
      continue;
    }

    // Pass through punctuation, numbers, spaces
    out += sub1;
    i += 1;
    prevWasConsonant = false;
  }

  return out;
}

// Transliterate Gujarati / Devanagari to English Latin text
function transliterateIndicToEnglish(word: string): string {
  // Check direct reverse dictionary first
  const match = REVERSE_LOOKUP.get(word.toLowerCase());
  if (match) return match.en;

  const gujToLatinMap: Record<string, string> = {
    'ક': 'k', 'ખ': 'kh', 'ગ': 'g', 'ઘ': 'gh', 'ચ': 'ch', 'છ': 'chh', 'જ': 'j', 'ઝ': 'jh',
    'ટ': 't', 'ઠ': 'th', 'ડ': 'd', 'ઢ': 'dh', 'ણ': 'n', 'ત': 't', 'થ': 'th', 'દ': 'd', 'ધ': 'dh',
    'ન': 'n', 'પ': 'p', 'ફ': 'f', 'બ': 'b', 'ભ': 'bh', 'મ': 'm', 'ય': 'y', 'ર': 'r', 'લ': 'l', 'ળ': 'l',
    'વ': 'v', 'શ': 'sh', 'ષ': 'sh', 'સ': 's', 'હ': 'h', 'ક્ષ': 'ksh', 'જ્ઞ': 'gn',
    'ા': 'a', 'િ': 'i', 'ી': 'i', 'ુ': 'u', 'ૂ': 'u', 'ે': 'e', 'ૈ': 'ai', 'ો': 'o', 'ૌ': 'au',
    'ં': 'n', 'અ': 'a', 'આ': 'a', 'ઇ': 'i', 'ઈ': 'i', 'ઉ': 'u', 'ઊ': 'u', 'એ': 'e', 'ઐ': 'ai', 'ઓ': 'o', 'ઔ': 'au',
  };

  // Convert Devanagari to Gujarati first for uniform mapping
  const normalized = convertDevanagariToGujarati(word);
  let res = '';
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    res += gujToLatinMap[ch] || ch;
  }

  // Capitalize first character
  if (res.length > 0) {
    return res.charAt(0).toUpperCase() + res.slice(1);
  }
  return res;
}

// General text transliterator across languages
export function formatIndicText(text: string, lang: AppLanguage): string {
  if (!text) return '';
  const trimmed = text.trim();

  // If text contains brackets like "ભાવેશભાઈ પટેલ (Bhavesh Patel)"
  const bracketMatch = trimmed.match(/^(.*?)\s*\((.*?)\)$/);
  if (bracketMatch) {
    const guPart = bracketMatch[1].trim();
    const enPart = bracketMatch[2].trim();
    if (lang === 'en') return enPart;
    if (lang === 'gu') return guPart;
    if (lang === 'hi') return convertGujaratiToDevanagari(guPart);
    return guPart;
  }

  // 1. Check Google translation cache first
  const cachedGoogle = getCachedTranslation(trimmed, lang);
  if (cachedGoogle) {
    return cachedGoogle;
  }

  // 2. Check whole phrase in dictionary
  const wholeMatch = COMMON_INDIC_DICTIONARY[trimmed.toLowerCase()] || REVERSE_LOOKUP.get(trimmed.toLowerCase());
  if (wholeMatch) {
    return wholeMatch[lang];
  }

  // 3. Trigger Google translation in the background to populate cache dynamically
  if (typeof window !== 'undefined' && trimmed.length > 1) {
    convertIndicText(trimmed, lang).catch(() => {});
  }

  // 4. Tokenize string preserving whitespace and punctuation
  const tokens = trimmed.split(/(\s+|[,\-./()]+)/);
  return tokens
    .map(token => {
      if (!token || /^\s+$/.test(token) || /^[,\-./()0-9]+$/.test(token)) {
        return token;
      }

      const lower = token.toLowerCase();

      // Check token in Google cache
      const tokenCached = getCachedTranslation(token, lang);
      if (tokenCached) {
        return tokenCached;
      }

      // Check individual word in dictionary
      const wordMatch = COMMON_INDIC_DICTIONARY[lower] || REVERSE_LOOKUP.get(lower);
      if (wordMatch) {
        return wordMatch[lang];
      }

      const hasLatin = /[a-zA-Z]/.test(token);
      const hasGuj = /[\u0A80-\u0AFF]/.test(token);
      const hasDev = /[\u0900-\u097F]/.test(token);

      if (lang === 'gu') {
        if (hasLatin) return transliterateWordToIndic(token, 'gu');
        if (hasDev) return convertDevanagariToGujarati(token);
        return token;
      } else if (lang === 'hi') {
        if (hasLatin) return transliterateWordToIndic(token, 'hi');
        if (hasGuj) return convertGujaratiToDevanagari(token);
        return token;
      } else {
        // lang === 'en'
        if (hasGuj || hasDev) return transliterateIndicToEnglish(token);
        // Capitalize Latin word
        return token.charAt(0).toUpperCase() + token.slice(1);
      }
    })
    .join('');
}

export function formatPartyName(name: string, lang: AppLanguage): string {
  return formatIndicText(name, lang);
}

export function formatDescription(desc: string, lang: AppLanguage): string {
  return formatIndicText(desc, lang);
}

export function formatNotes(notes: string, lang: AppLanguage): string {
  return formatIndicText(notes, lang);
}

/**
 * Full Async Google Translation & Transliteration
 * Directly converts text dynamically via Google Input Tools and Google Translate
 */
export async function formatIndicTextAsync(text: string, lang: AppLanguage): Promise<string> {
  return await convertIndicText(text, lang);
}

export async function formatPartyNameAsync(name: string, lang: AppLanguage): Promise<string> {
  return await convertIndicText(name, lang);
}

// Re-export core Google translation capabilities
export {
  convertIndicText,
  googleTransliterate,
  googleTranslate,
  getCachedTranslation,
  subscribeTranslationCache,
};

