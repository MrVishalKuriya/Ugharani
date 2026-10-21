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
  amit: { gu: 'અમિત', hi: 'अमित', en: 'Amit' },
  mahesh: { gu: 'મહેશ', hi: 'महेश', en: 'Mahesh' },
  suresh: { gu: 'સુરેશ', hi: 'सुरेश', en: 'Suresh' },
  ramesh: { gu: 'રમેશ', hi: 'रमेश', en: 'Ramesh' },
  dinesh: { gu: 'દિનેશ', hi: 'दिनेश', en: 'Dinesh' },
  naresh: { gu: 'નરેશ', hi: 'नरेश', en: 'Naresh' },
  hitesh: { gu: 'હિતેશ', hi: 'हितेश', en: 'Hitesh' },
  kamlesh: { gu: 'કમલેશ', hi: 'कमलेश', en: 'Kamlesh' },
  jagdish: { gu: 'જગદીશ', hi: 'जगदीश', en: 'Jagdish' },
  manoj: { gu: 'મનોજ', hi: 'मनोज', en: 'Manoj' },
  vijay: { gu: 'વિજય', hi: 'विजय', en: 'Vijay' },
  ajay: { gu: 'અજય', hi: 'अजय', en: 'Ajay' },
  jay: { gu: 'જય', hi: 'जय', en: 'Jay' },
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

  // Surnames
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

// Consonant Digraphs for English -> Indic transliteration
const CONSONANT_DIGRAPHS: Array<[string, { gu: string; hi: string }]> = [
  ['ksha', { gu: 'ક્ષ', hi: 'क्ष' }],
  ['kshi', { gu: 'ક્ષિ', hi: 'क्षि' }],
  ['kshu', { gu: 'ક્ષુ', hi: 'क्षु' }],
  ['kshe', { gu: 'ક્ષે', hi: 'क्षे' }],
  ['ksho', { gu: 'ક્ષો', hi: 'क्षो' }],
  ['ksh', { gu: 'ક્ષ', hi: 'क्ष' }],
  ['gya', { gu: 'જ્ઞ', hi: 'ज्ञ' }],
  ['gna', { gu: 'જ્ઞ', hi: 'ज्ञ' }],
  ['chh', { gu: 'છ', hi: 'छ' }],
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

  // 2. Phonetic token traversal
  let i = 0;
  let out = '';
  let prevWasConsonant = false;

  while (i < word.length) {
    const sub3 = word.slice(i, i + 3);
    const sub2 = word.slice(i, i + 2);
    const sub1 = word[i];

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

    // Consonant Digraphs
    const matchedDigraph = CONSONANT_DIGRAPHS.find(([d]) => word.startsWith(d, i));
    if (matchedDigraph) {
      out += matchedDigraph[1][lang];
      i += matchedDigraph[0].length;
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

  // Check whole phrase in dictionary
  const wholeMatch = COMMON_INDIC_DICTIONARY[trimmed.toLowerCase()] || REVERSE_LOOKUP.get(trimmed.toLowerCase());
  if (wholeMatch) {
    return wholeMatch[lang];
  }

  // Tokenize string preserving whitespace and punctuation
  const tokens = trimmed.split(/(\s+|[,\-./()]+)/);
  return tokens
    .map(token => {
      if (!token || /^\s+$/.test(token) || /^[,\-./()0-9]+$/.test(token)) {
        return token;
      }

      const lower = token.toLowerCase();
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
