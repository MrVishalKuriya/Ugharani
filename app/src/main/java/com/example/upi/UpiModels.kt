package com.example.upi

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Standard UPI URI parameters based on NPCI specifications:
 * upi://pay?pa={payee_vpa}&pn={payee_name}&am={amount}&cu=INR&tn={note}&tr={txn_ref}
 */
data class UpiPaymentData(
    val payeeVpa: String,           // pa: Payee virtual payment address
    val payeeName: String,          // pn: Payee merchant/business name
    val amount: Double,             // am: Amount in INR (e.g. 1500.00)
    val currency: String = "INR",   // cu: Currency code (defaults to INR)
    val transactionNote: String,    // tn: Note describing the bill or invoice
    val transactionRef: String,     // tr: Unique merchant transaction ref (max 35 chars)
    val merchantCode: String? = null, // mc: Merchant category code
    val sign: String? = null        // Digital signature if signed QR
)

/**
 * Diagnostic status for QR Code validation
 */
enum class QrSecurityStatus {
    VERIFIED_SAFE,          // Fully matches registered merchant UPI and valid format
    VPA_MISMATCH_TAMPERED,  // Payee VPA does not match merchant's own registered UPI VPA
    MALFORMED_URI,          // Does not conform to upi://pay? scheme
    MISSING_REQUIRED_FIELDS,// Missing pa, pn, or am
    INVALID_AMOUNT,         // Amount <= 0 or non-numeric
    NON_INR_CURRENCY        // Currency is not INR
}

/**
 * Result of comprehensive QR validation
 */
data class UpiValidationResult(
    val isValid: Boolean,
    val securityStatus: QrSecurityStatus,
    val parsedData: UpiPaymentData? = null,
    val errors: List<String> = emptyList(),
    val warnings: List<String> = emptyList(),
    val rawQrString: String = ""
)

/**
 * Status of payment verification & reconciliation
 */
enum class PaymentVerificationStatus {
    VERIFIED_RECEIVED,       // Confirmed credited to merchant bank account
    PENDING_SETTLEMENT,      // Debited from payer, undergoing interbank settlement (T+1/24h)
    CLAIMED_UNCONFIRMED,     // Customer submitted UTR, but merchant bank account shows no credit yet
    FAILED_BOUNCED,          // NPCI / Bank declined, transaction rolled back
    AUTO_REVERSED,           // Funds deducted then returned to payer's bank within 48h
    DISPUTED                 // Chargeback or fraudulent claim
}

/**
 * Reasons for failed UPI transactions
 */
enum class FailedReason(val code: String, val labelEn: String, val labelGu: String, val labelHi: String) {
    BANK_SERVER_DOWN("U19", "Payer's Bank Server Down", "ગ્રાહકની બેંકનું સર્વર ડાઉન છે", "ग्राहक का बैंक सर्वर डाउन है"),
    INSUFFICIENT_FUNDS("U01", "Insufficient Balance", "ખાતામાં પૂરતી રકમ નથી", "खाते में पर्याप्त राशि नहीं है"),
    LIMIT_EXCEEDED("U30", "Daily UPI Transaction Limit Exceeded", "દૈનિક UPI મર્યાદા વટાવી ગઈ છે", "दैनिक UPI सीमा पार हो गई है"),
    INVALID_PIN("ZM", "Wrong UPI PIN Entered", "ખોટો UPI PIN દાખલ કર્યો", "गलत UPI पिन दर्ज किया"),
    TRANSACTION_TIMEOUT("U69", "Transaction Timed Out", "સમયસમાપ્તિ (ટાઈમઆઉટ)", "लेनदेन समय समाप्त"),
    PAYMENT_DECLINED("U28", "Declined by Customer / Bank PSP", "ગ્રાહક અથવા બેંક દ્વારા નકારાયેલ", "ग्राहक या बैंक द्वारा अस्वीकृत"),
    EXPIRED_QR("EXP", "Dynamic QR Code Expired", "QR કોડની મુદત પૂરી થઈ ગઈ છે", "QR कोड समाप्त हो गया है"),
    TAMPERED_VPA("FRAUD", "Suspicious or Invalid Payee VPA", "શંકાસ્પદ અથવા અમાન્ય UPI ID", "संदिग्ध या अमान्य UPI ID")
}

/**
 * Diagnostic analysis for why a QR scan failed on customer's phone
 */
data class QrScanDiagnostic(
    val symptom: String,
    val possibleCauseEn: String,
    val possibleCauseGu: String,
    val recommendationEn: String,
    val recommendationGu: String
)
