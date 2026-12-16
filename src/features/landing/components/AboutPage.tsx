import React from 'react';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import { PublicPageLayout } from './PublicPageLayout';

export const AboutPage: React.FC<{ language: AppLanguage }> = ({ language }) => (
  <PublicPageLayout
    title={loc(language, 'અમારા વિશે (About Ugharani)', 'हमारे बारे में (About Ugharani)', 'About Ugharani')}
    language={language}
  >
    <p>
      {loc(
        language,
        'ઉઘરાણી (Ugharani) એ ભારતના નાના અને મધ્યમ વેપારીઓ, દુકાનદારો અને સર્વિસ પ્રોવાઇડર્સ માટે બનાવવામાં આવેલ એક સરળ અને સુરક્ષિત ડિજિટલ ખાતાવહી (Digital Khata) અને પેમેન્ટ ટ્રેકર પ્લેટફોર્મ છે.',
        'उघराणी (Ugharani) भारत के छोटे और मध्यम व्यापारियों, दुकानदारों और सेवा प्रदाताओं के लिए बनाया गया एक सरल और सुरक्षित डिजिटल बहीखाता और पेमेंट ट्रैकर प्लेटफॉर्म है।',
        'Ugharani is a simple, fast, and secure Digital Khata, Cashbook, and UPI Payment Tracker built for Indian shopkeepers, wholesalers, and service providers.'
      )}
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">
      {loc(language, 'મુખ્ય સુવિધાઓ', 'मुख्य विशेषताएं', 'Core Features')}
    </h2>
    <ul className="list-disc pl-5 space-y-1.5">
      <li>{loc(language, 'ગ્રાહક અને વેપારી ખાતાવહી (You Gave / You Got) રનિંગ બેલેન્સ સાથે', 'ग्राहक और सप्लायर खाता (You Gave / You Got) रनिंग बैलेंस के साथ', 'Customer & Supplier Ledger with automatic running balance')}</li>
      <li>{loc(language, 'દૈનિક રોકડ ખાતું (Cashbook) — આવક અને જાવકનો સંપૂર્ણ હિસાબ', 'दैनिक कैशबुक — नकद आवक और जावक का पूरा हिसाब', 'Daily Cashbook register for Cash In & Cash Out tracking')}</li>
      <li>{loc(language, '૧-ક્લિક WhatsApp અને UPI QR પેમેન્ટ રિમાઇન્ડર', '1-क्लिक WhatsApp और UPI QR पेमेंट रिमाइंडर', '1-tap WhatsApp & UPI QR collection reminders')}</li>
      <li>{loc(language, 'GST ઇન્વૉઇસ અને PDF સ્ટેટમેન્ટ જનરેશન', 'GST इनवॉइस और PDF स्टेटमेंट', 'GST Invoice maker and PDF/CSV statement exports')}</li>
    </ul>
  </PublicPageLayout>
);
