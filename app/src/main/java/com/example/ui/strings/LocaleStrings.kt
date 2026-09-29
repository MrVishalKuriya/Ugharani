package com.example.ui.strings

object LocaleStrings {

    fun get(key: String, lang: String): String {
        val map = when (lang) {
            "gu" -> gu
            "hi" -> hi
            else -> en
        }
        return map[key] ?: en[key] ?: key
    }

    private val gu = mapOf(
        "app_title" to "ઉઘરાણી (Ugharani)",
        "tab_dues" to "ઉઘરાણીઓ",
        "tab_check_payment" to "પેમેન્ટ ચકાસણી",
        "tab_customers" to "ગ્રાહકો",
        "tab_analytics" to "હિસાબ & ટ્રેન્ડ્સ",
        "tab_settings" to "પ્રોફાઇલ & સેટિંગ્સ",

        "total_outstanding" to "કુલ બાકી ઉઘરાણી",
        "overdue_dues" to "મુદત વીતી ગયેલ (ઓવરડ્યુ)",
        "total_collected" to "ચુકવણી પ્રાપ્ત (કલેક્શન)",
        "recovery_rate" to "વસૂલાત દર (રિકવરી રેટ)",
        "failed_disputed" to "અટકેલી / અમાન્ય ચુકવણી",

        "all" to "બધી",
        "pending" to "બાકી",
        "overdue" to "ઓવરડ્યુ",
        "paid" to "ચૂકવાયેલ",
        "failed" to "અટકેલ/વિવાદિત",

        "qr_check_title" to "UPI QR પેમેન્ટ ચકાસણી & UTR તપાસ",
        "qr_check_subtitle" to "નિષ્ફળ ટ્રાન્ઝેક્શન, ગુમ થયેલ પુષ્ટિઓ અને અમાન્ય QR સ્કેનની યોગ્ય ચકાસણી કરો",

        "enter_utr_hint" to "12-અંકનો UTR / બેંક સંદર્ભ નંબર દાખલ કરો...",
        "verify_utr_btn" to "ચકાસો (Verify UTR)",
        "utr_status" to "ચુકવણી સ્થિતિ",
        "verified_received" to "ખાતામાં જમા (વેરિફાઇડ)",
        "pending_settlement" to "બેંક ક્લિયરિંગ ચાલુ",
        "claimed_unconfirmed" to "ગ્રાહકે કરેલ દાવો (વણચકાસાયેલ)",
        "failed_bounced" to "નિષ્ફળ / બાઉન્સ થયેલ",
        "auto_reversed" to "ઓટો રિવર્સ થયેલ",

        "diagnose_qr" to "QR કોડ સ્કેન વિશ્લેષણ & ટેસ્ટિંગ",
        "paste_qr_hint" to "QR કોડ સ્ટ્રિંગ અથવા upi://pay લિંક પેસ્ટ કરો...",
        "validate_qr_btn" to "QR કોડ તપાસો",
        "qr_valid" to "માન્ય NPCI UPI QR કોડ",
        "qr_invalid" to "અમાન્ય અથવા શંકાસ્પદ QR કોડ",
        "qr_tampered" to "ચેતવણી: UPI ID મેળ ખાતું નથી (છેડછાડ)",

        "failed_txns" to "નિષ્ફળ ટ્રાન્ઝેક્શન્સ રિઝોલ્યુશન",
        "retry_payment" to "નવો QR કોડ આપો / પુનઃપ્રયાસ",
        "notify_customer" to "ગ્રાહકને વોટ્સએપ પર જાણ કરો",

        "add_due" to "નવી ઉઘરાણી ઉમેરો",
        "customer_name" to "ગ્રાહકનું નામ",
        "amount" to "રકમ (₹)",
        "due_date" to "ચુકવણી તારીખ",
        "description" to "વિગત / બિલ નંબર",
        "whatsapp_phone" to "વોટ્સએપ મોબાઈલ (+91...)",

        "view_qr" to "UPI QR જુઓ",
        "send_reminder" to "યાદ અપાવો",
        "mark_paid" to "જમા નોંધો",

        "polite_tone" to "નમ્ર (Polite 🙏)",
        "friendly_tone" to "મિત્રતાપૂર્ણ (Friendly 😊)",
        "firm_tone" to "કડક (Firm ⚠️)",

        "copy_upi_link" to "UPI લિંક કોપી કરો",
        "open_upi_app" to "UPI એપમાં ખોલો",
        "share_whatsapp" to "વોટ્સએપ પર મોકલો",
        "check_received_now" to "પેમેન્ટ મળ્યું કે નહીં ચકાસો",
        "save" to "સાચવો",
        "cancel" to "રદ કરો"
    )

    private val hi = mapOf(
        "app_title" to "उघराणी (Ugharani)",
        "tab_dues" to "बकाया राशियाँ",
        "tab_check_payment" to "पेमेंट जाँच",
        "tab_customers" to "ग्राहक",
        "tab_analytics" to "हिसाब & ट्रेंड्स",
        "tab_settings" to "प्रोफाइल & सेटिंग्स",

        "total_outstanding" to "कुल बकाया राशि",
        "overdue_dues" to "अतिदेय (ओवरड्यू)",
        "total_collected" to "प्राप्त भुगतान",
        "recovery_rate" to "वसूली दर (रिकवरी रेट)",
        "failed_disputed" to "विफल / विवादित लेनदेन",

        "all" to "सभी",
        "pending" to "बकाया",
        "overdue" to "ओवरड्यू",
        "paid" to "जमा",
        "failed" to "विफल/विवादित",

        "qr_check_title" to "UPI QR पेमेंट जाँच & UTR समाधान",
        "qr_check_subtitle" to "विफल लेनदेन, छूटी हुई पुष्टि और अमान्य QR स्कैन का तुरंत समाधान करें",

        "enter_utr_hint" to "12-अंकों का UTR / बैंक संदर्भ नंबर दर्ज करें...",
        "verify_utr_btn" to "सत्यापित करें (Verify UTR)",
        "utr_status" to "भुगतान स्थिति",
        "verified_received" to "खाते में प्राप्त (सत्यापित)",
        "pending_settlement" to "बैंक सेटलमेंट जारी",
        "claimed_unconfirmed" to "ग्राहक का दावा (असत्यापित)",
        "failed_bounced" to "विफल / बाउंस",
        "auto_reversed" to "ऑटो-रिवर्स",

        "diagnose_qr" to "QR कोड स्कैन डायग्नोस्टिक्स",
        "paste_qr_hint" to "QR कोड स्ट्रिंग या upi://pay लिंक यहाँ पेस्ट करें...",
        "validate_qr_btn" to "QR कोड जाँचें",
        "qr_valid" to "वैध NPCI UPI QR कोड",
        "qr_invalid" to "अमान्य अथवा खराब QR कोड",
        "qr_tampered" to "चेतावनी: UPI ID मेल नहीं खा रही (छेड़छाड़)",

        "failed_txns" to "विफल लेनदेन समाधान",
        "retry_payment" to "नया QR कोड दें / री-ट्राई",
        "notify_customer" to "व्हाट्सएप पर सूचित करें",

        "add_due" to "नया बकाया जोड़ें",
        "customer_name" to "ग्राहक का नाम",
        "amount" to "राशि (₹)",
        "due_date" to "अंतिम तिथि",
        "description" to "विवरण / बिल नंबर",
        "whatsapp_phone" to "व्हाट्सएप मोबाइल (+91...)",

        "view_qr" to "UPI QR देखें",
        "send_reminder" to "याद दिलाएँ",
        "mark_paid" to "भुगतान दर्ज करें",

        "polite_tone" to "विनम्र (Polite 🙏)",
        "friendly_tone" to "मित्रवत (Friendly 😊)",
        "firm_tone" to "सख्त (Firm ⚠️)",

        "copy_upi_link" to "UPI लिंक कॉपी करें",
        "open_upi_app" to "UPI ऐप में खोलें",
        "share_whatsapp" to "व्हाट्सएप पर भेजें",
        "check_received_now" to "भुगतान जाँचें",
        "save" to "सहेजें",
        "cancel" to "रद्द करें"
    )

    private val en = mapOf(
        "app_title" to "Ugharani (ઉઘરાણી)",
        "tab_dues" to "Dues Ledger",
        "tab_check_payment" to "Check Payment",
        "tab_customers" to "Customers",
        "tab_analytics" to "Trends & History",
        "tab_settings" to "Profile & Settings",

        "total_outstanding" to "Total Outstanding",
        "overdue_dues" to "Overdue Dues",
        "total_collected" to "Total Collected",
        "recovery_rate" to "Recovery Rate",
        "failed_disputed" to "Failed / Disputed",

        "all" to "All",
        "pending" to "Pending",
        "overdue" to "Overdue",
        "paid" to "Paid",
        "failed" to "Failed/Disputed",

        "qr_check_title" to "UPI QR Payment Verification & UTR Reconciliation",
        "qr_check_subtitle" to "Resolve failed transactions, missing payment credits, and invalid QR scan errors",

        "enter_utr_hint" to "Enter 12-digit UTR / RRN reference number...",
        "verify_utr_btn" to "Verify UTR",
        "utr_status" to "Payment Status",
        "verified_received" to "Verified Credited",
        "pending_settlement" to "Pending Settlement (T+1)",
        "claimed_unconfirmed" to "Customer Claimed (Unconfirmed)",
        "failed_bounced" to "Failed / Bounced",
        "auto_reversed" to "Auto-Reversed",

        "diagnose_qr" to "QR Code Diagnostics & Validator",
        "paste_qr_hint" to "Paste QR string or upi://pay URI to inspect...",
        "validate_qr_btn" to "Validate QR",
        "qr_valid" to "Valid NPCI UPI QR Code",
        "qr_invalid" to "Invalid or Corrupted QR Code",
        "qr_tampered" to "SECURITY WARNING: VPA Mismatch / Tampered",

        "failed_txns" to "Failed Transactions Resolver",
        "retry_payment" to "Regenerate Fresh QR / Retry",
        "notify_customer" to "Notify Customer via WhatsApp",

        "add_due" to "Add New Due",
        "customer_name" to "Customer Name",
        "amount" to "Amount (₹)",
        "due_date" to "Due Date",
        "description" to "Description / Invoice #",
        "whatsapp_phone" to "WhatsApp Number (+91...)",

        "view_qr" to "View UPI QR",
        "send_reminder" to "Send Reminder",
        "mark_paid" to "Record Payment",

        "polite_tone" to "Polite 🙏",
        "friendly_tone" to "Friendly 😊",
        "firm_tone" to "Firm ⚠️",

        "copy_upi_link" to "Copy UPI Link",
        "open_upi_app" to "Open in UPI App",
        "share_whatsapp" to "Share on WhatsApp",
        "check_received_now" to "Check Payment Received",
        "save" to "Save",
        "cancel" to "Cancel"
    )
}
