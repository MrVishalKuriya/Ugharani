package com.example.upi

import android.net.Uri
import java.net.URLDecoder
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.util.Locale
import java.util.regex.Pattern

object UpiManager {

    // Regex for standard Indian UPI Virtual Payment Address (e.g. vishal@okhdfcbank, 9876543210@paytm, shop.name@sbi)
    private val VPA_REGEX = Pattern.compile("^[a-zA-Z0-9.\\-_]{2,256}@[a-zA-Z0-9.\\-_]{2,64}$")

    /**
     * Builds a standard NPCI compliant UPI Payment URI
     */
    fun buildUpiUri(data: UpiPaymentData): String {
        val encodedPn = URLEncoder.encode(data.payeeName.trim(), StandardCharsets.UTF_8.toString()).replace("+", "%20")
        val encodedTn = URLEncoder.encode(data.transactionNote.trim(), StandardCharsets.UTF_8.toString()).replace("+", "%20")
        val formattedAmount = String.format(Locale.US, "%.2f", data.amount)

        val builder = StringBuilder("upi://pay?")
        builder.append("pa=").append(data.payeeVpa.trim())
        builder.append("&pn=").append(encodedPn)
        builder.append("&am=").append(formattedAmount)
        builder.append("&cu=").append(data.currency)
        builder.append("&tn=").append(encodedTn)
        builder.append("&tr=").append(data.transactionRef.trim())

        if (!data.merchantCode.isNullOrBlank()) {
            builder.append("&mc=").append(data.merchantCode.trim())
        }
        if (!data.sign.isNullOrBlank()) {
            builder.append("&sign=").append(data.sign.trim())
        }

        return builder.toString()
    }

    /**
     * Parses and deeply validates any scanned or entered QR string
     */
    fun validateAndParseUpiString(
        rawInput: String,
        registeredMerchantVpa: String? = null
    ): UpiValidationResult {
        val trimmed = rawInput.trim()
        val errors = mutableListOf<String>()
        val warnings = mutableListOf<String>()

        if (trimmed.isEmpty()) {
            return UpiValidationResult(
                isValid = false,
                securityStatus = QrSecurityStatus.MALFORMED_URI,
                errors = listOf("QR string is completely empty"),
                rawQrString = rawInput
            )
        }

        // Check if it starts with upi://pay
        val uriString = if (trimmed.startsWith("upi://pay", ignoreCase = true)) {
            trimmed
        } else if (trimmed.contains("upi://pay?", ignoreCase = true)) {
            // Extracted from wrapped link
            val startIndex = trimmed.indexOf("upi://pay?", ignoreCase = true)
            trimmed.substring(startIndex)
        } else {
            return UpiValidationResult(
                isValid = false,
                securityStatus = QrSecurityStatus.MALFORMED_URI,
                errors = listOf("Invalid QR code: Missing 'upi://pay' scheme. This is not an Indian NPCI UPI payment QR."),
                rawQrString = rawInput
            )
        }

        try {
            val uri = Uri.parse(uriString)
            val pa = uri.getQueryParameter("pa")
            val pn = uri.getQueryParameter("pn")
            val amStr = uri.getQueryParameter("am")
            val cu = uri.getQueryParameter("cu") ?: "INR"
            val tn = uri.getQueryParameter("tn") ?: ""
            val tr = uri.getQueryParameter("tr") ?: ""
            val mc = uri.getQueryParameter("mc")

            // Validate Payee VPA
            if (pa.isNullOrBlank()) {
                errors.add("Missing required payee address ('pa')")
            } else if (!VPA_REGEX.matcher(pa.trim()).matches()) {
                errors.add("Invalid VPA format: '$pa'. Must be formatted like name@bankhandle")
            }

            // Validate Payee Name
            val decodedPn = pn?.let {
                try { URLDecoder.decode(it, StandardCharsets.UTF_8.toString()) } catch (e: Exception) { it }
            } ?: ""
            if (decodedPn.isBlank()) {
                warnings.add("Payee name ('pn') is empty. Banking apps may display 'Unknown Merchant'.")
            }

            // Validate Amount
            var amount = 0.0
            if (amStr.isNullOrBlank()) {
                warnings.add("Amount ('am') is not preset. Customer can enter any arbitrary amount.")
            } else {
                try {
                    amount = amStr.toDouble()
                    if (amount <= 0.0) {
                        errors.add("Invalid amount: '$amStr'. Amount must be strictly greater than 0.")
                    }
                } catch (e: NumberFormatException) {
                    errors.add("Malformed amount: '$amStr' is not a valid decimal number.")
                }
            }

            // Validate Currency
            if (!cu.equals("INR", ignoreCase = true)) {
                errors.add("Invalid currency: '$cu'. Indian UPI strictly supports 'INR'.")
            }

            // Tamper Check against merchant's own registered VPA
            var securityStatus = if (errors.isEmpty()) QrSecurityStatus.VERIFIED_SAFE else QrSecurityStatus.MISSING_REQUIRED_FIELDS

            if (!registeredMerchantVpa.isNullOrBlank() && !pa.isNullOrBlank()) {
                if (!pa.trim().equals(registeredMerchantVpa.trim(), ignoreCase = true)) {
                    securityStatus = QrSecurityStatus.VPA_MISMATCH_TAMPERED
                    errors.add("SECURITY ALERT: QR Payee VPA ($pa) does NOT match your registered business UPI ID ($registeredMerchantVpa). Risk of QR sticker swapping or phishing!")
                }
            }

            val parsedData = if (pa != null) {
                UpiPaymentData(
                    payeeVpa = pa.trim(),
                    payeeName = decodedPn.ifBlank { "Merchant" },
                    amount = amount,
                    currency = cu.uppercase(),
                    transactionNote = try { URLDecoder.decode(tn, StandardCharsets.UTF_8.toString()) } catch (e: Exception) { tn },
                    transactionRef = tr,
                    merchantCode = mc
                )
            } else null

            return UpiValidationResult(
                isValid = errors.isEmpty(),
                securityStatus = securityStatus,
                parsedData = parsedData,
                errors = errors,
                warnings = warnings,
                rawQrString = rawInput
            )
        } catch (e: Exception) {
            return UpiValidationResult(
                isValid = false,
                securityStatus = QrSecurityStatus.MALFORMED_URI,
                errors = listOf("Failed to parse UPI QR URI: ${e.localizedMessage ?: "Unknown parse error"}"),
                rawQrString = rawInput
            )
        }
    }

    /**
     * Diagnostic scanner error analysis
     */
    fun diagnoseScanFailure(symptom: String): QrScanDiagnostic {
        return when {
            symptom.contains("unsupported", ignoreCase = true) || symptom.contains("format", ignoreCase = true) -> {
                QrScanDiagnostic(
                    symptom = "App reports 'Invalid QR Code' or 'Unsupported Format'",
                    possibleCauseEn = "The QR code lacks the standard 'upi://pay' scheme, or has invalid unescaped characters in the note/business name.",
                    possibleCauseGu = "QR કોડમાં સ્ટાન્ડર્ડ 'upi://pay' સ્કીમ નથી અથવા નોંધ/નામમાં અમાન્ય અક્ષરો છે.",
                    recommendationEn = "Regenerate the QR with standard NPCI URL-encoding and test with Google Pay, PhonePe, or Paytm.",
                    recommendationGu = "યોગ્ય NPCI ફોર્મેટ સાથે નવો QR કોડ બનાવો અને ગૂગલ પે / ફોનપેથી સ્કેન કરો."
                )
            }
            symptom.contains("blur", ignoreCase = true) || symptom.contains("detect", ignoreCase = true) -> {
                QrScanDiagnostic(
                    symptom = "Phone camera cannot detect or focus on the QR code",
                    possibleCauseEn = "Low contrast, small display size, screen glare, or insufficient quiet zone around the QR matrix.",
                    possibleCauseGu = "સ્ક્રીન પર અજવાળું ઓછું હોવું, QR કોડ નાનો હોવો અથવા કિનારીઓ સ્પષ્ટ ન હોવી.",
                    recommendationEn = "Increase screen brightness, zoom the QR display, and keep a clean white 4-module border.",
                    recommendationGu = "મોબાઇલની બ્રાઇટનેસ વધારો અને QR કોડ મોટો કરી વ્હાઇટ બોર્ડર સાથે દર્શાવો."
                )
            }
            symptom.contains("bank", ignoreCase = true) || symptom.contains("limit", ignoreCase = true) -> {
                QrScanDiagnostic(
                    symptom = "Payment declines after entering UPI PIN",
                    possibleCauseEn = "Customer reached daily bank limit (₹1,00,000) or customer's issuing bank server is temporarily offline.",
                    possibleCauseGu = "ગ્રાહકની બેંક સર્વર ડાઉન છે અથવા દૈનિક UPI મર્યાદા પૂરી થઈ ગઈ છે.",
                    recommendationEn = "Ask customer to retry after 15 minutes or use another bank account / NetBanking / Cash.",
                    recommendationGu = "ગ્રાહકને અન્ય બેંક એકાઉન્ટ અથવા નેટબેંકિંગ દ્વારા ચુકવણી કરવા વિનંતી કરો."
                )
            }
            else -> {
                QrScanDiagnostic(
                    symptom = "General Scan / Processing Failure",
                    possibleCauseEn = "Temporary network latency at NPCI gateway or corrupted QR scan input.",
                    possibleCauseGu = "NPCI ગેટવે પર નેટવર્ક ખામી અથવા સ્કેનિંગ દરમિયાન વિક્ષેપ.",
                    recommendationEn = "Use 1-tap direct payment link via WhatsApp or copy merchant UPI ID directly.",
                    recommendationGu = "વોટ્સએપ દ્વારા ડાયરેક્ટ પેમેન્ટ લિંક મોકલો અથવા UPI ID સીધું શેર કરો."
                )
            }
        }
    }

    /**
     * Formats 12-digit UTR verification WhatsApp message for customer
     */
    fun generateUtrCheckMessage(
        customerName: String,
        businessName: String,
        amount: Double,
        utrNumber: String,
        status: PaymentVerificationStatus,
        language: String
    ): String {
        val amt = String.format(Locale.US, "%.2f", amount)
        return when (language) {
            "gu" -> when (status) {
                PaymentVerificationStatus.VERIFIED_RECEIVED ->
                    "નમસ્તે $customerName 🙏\n$businessName તરફથી જાણ: તમારો UTR નંબર ($utrNumber) ₹$amt ની રકમ અમારા બેંક ખાતામાં સફળતાપૂર્વક જમા થઈ ગઈ છે. તમારો આભાર! ✅"
                PaymentVerificationStatus.PENDING_SETTLEMENT ->
                    "નમસ્તે $customerName 🙏\n$businessName: તમારો UTR નંબર ($utrNumber) ₹$amt માટે પ્રાપ્ત થયો છે. બેંક ક્લિયરિંગ ચાલુ છે (T+1 દિવસ લાગી શકે છે). ક્લિયર થતાં જ ખાતામાં જમા કરવામાં આવશે. ⏳"
                PaymentVerificationStatus.CLAIMED_UNCONFIRMED ->
                    "નમસ્તે $customerName,\n$businessName: તમે આપેલ UTR ($utrNumber) ₹$amt હજુ સુધી અમારા બેંક સ્ટેટમેન્ટમાં ક્રેડિટ થયેલ નથી. કૃપા કરીને બેંક ડેબિટ સ્ક્રીનશોટ શેર કરશો જેથી ચકાસણી પૂર્ણ કરી શકાય. 🙏"
                PaymentVerificationStatus.FAILED_BOUNCED, PaymentVerificationStatus.AUTO_REVERSED ->
                    "નમસ્તે $customerName,\n$businessName: તમારો ₹$amt નો UPI વ્યવહાર (UTR: $utrNumber) બેંક દ્વારા નકારાયો છે / રિવર્સ થયો છે. રકમ આપના ખાતામાં પરત આવી જશે. કૃપા કરીને પુનઃ ચુકવણી કરશો: upi://pay?pa=... ⚠️"
                PaymentVerificationStatus.DISPUTED ->
                    "નમસ્તે $customerName,\n$businessName: UTR $utrNumber અંગે વિસંગતતા જોવા મળી છે. કૃપા કરીને શોપ પર સંપર્ક કરશો."
            }
            "hi" -> when (status) {
                PaymentVerificationStatus.VERIFIED_RECEIVED ->
                    "नमस्ते $customerName 🙏\n$businessName की ओर से सूचना: आपका UTR ($utrNumber) ₹$amt हमारे बैंक खाते में सफलतापूर्वक जमा हो गया है। धन्यवाद! ✅"
                PaymentVerificationStatus.PENDING_SETTLEMENT ->
                    "नमस्ते $customerName 🙏\n$businessName: आपका UTR ($utrNumber) प्राप्त हुआ है। बैंक सेटलमेंट जारी है, सेटल होते ही कन्फर्मेशन मिल जाएगा। ⏳"
                PaymentVerificationStatus.CLAIMED_UNCONFIRMED ->
                    "नमस्ते $customerName,\n$businessName: आपके द्वारा दिया गया UTR ($utrNumber) ₹$amt अभी तक हमारे खाते में क्रेडिट नहीं दिखा रहा है। कृपया पेमेंट स्क्रीनशॉट साझा करें। 🙏"
                PaymentVerificationStatus.FAILED_BOUNCED, PaymentVerificationStatus.AUTO_REVERSED ->
                    "नमस्ते $customerName,\n$businessName: आपका लेनदेन (UTR: $utrNumber) बैंक स्तर पर विफल रहा। राशि आपके खाते में वापस आ जाएगी। कृपया पुनः प्रयास करें। ⚠️"
                PaymentVerificationStatus.DISPUTED ->
                    "नमस्ते $customerName,\n$businessName: UTR $utrNumber पर बैंक विसंगति है। कृपया तुरंत संपर्क करें।"
            }
            else -> when (status) {
                PaymentVerificationStatus.VERIFIED_RECEIVED ->
                    "Hello $customerName 🙏\nFrom $businessName: Your payment of ₹$amt with UTR $utrNumber has been verified and credited to our account. Thank you! ✅"
                PaymentVerificationStatus.PENDING_SETTLEMENT ->
                    "Hello $customerName 🙏\nFrom $businessName: Your UTR $utrNumber for ₹$amt is recorded. Bank clearing is in progress. We will confirm once settled. ⏳"
                PaymentVerificationStatus.CLAIMED_UNCONFIRMED ->
                    "Hello $customerName,\nFrom $businessName: UTR $utrNumber (₹$amt) is not reflecting in our bank statement yet. Please share the payment screenshot so we can reconcile with the bank. 🙏"
                PaymentVerificationStatus.FAILED_BOUNCED, PaymentVerificationStatus.AUTO_REVERSED ->
                    "Hello $customerName,\nFrom $businessName: Transaction with UTR $utrNumber failed at the bank gateway. Funds will be reversed to your account. Please retry payment. ⚠️"
                PaymentVerificationStatus.DISPUTED ->
                    "Hello $customerName,\nFrom $businessName: There is a reconciliation discrepancy for UTR $utrNumber. Please get in touch with us."
            }
        }
    }
}
