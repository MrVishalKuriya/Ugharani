package com.example.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.example.data.repository.UgharaniRepository
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import com.example.upi.UpiManager
import com.example.upi.UpiPaymentData
import com.example.upi.UpiValidationResult
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class UgharaniMetrics(
    val totalOutstandingRupees: Double = 0.0,
    val overdueCount: Int = 0,
    val totalCollectedRupees: Double = 0.0,
    val recoveryRatePercent: Int = 0,
    val failedOrDisputedCount: Int = 0
)

class UgharaniViewModel(
    private val repository: UgharaniRepository
) : ViewModel() {

    init {
        viewModelScope.launch {
            repository.seedInitialDataIfNeeded()
            repository.markOverdueDues()
        }
    }

    val profile: StateFlow<ProfileEntity> = repository.profileFlow
        .map { it ?: ProfileEntity() }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = ProfileEntity()
        )

    val customers: StateFlow<List<CustomerEntity>> = repository.customersFlow
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

    val dues: StateFlow<List<DueEntity>> = repository.duesFlow
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

    val payments: StateFlow<List<PaymentRecordEntity>> = repository.paymentsFlow
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

    val metrics: StateFlow<UgharaniMetrics> = combine(dues, payments) { duesList, paymentsList ->
        val pendingDues = duesList.filter { it.status == "pending" || it.status == "overdue" || it.status == "disputed" }
        val outstanding = pendingDues.sumOf { it.amountInRupees }
        val overdue = duesList.count { it.status == "overdue" }

        val verifiedPayments = paymentsList.filter { it.verificationStatus == PaymentVerificationStatus.VERIFIED_RECEIVED.name }
        val collected = verifiedPayments.sumOf { it.amountInRupees }

        val totalTotal = outstanding + collected
        val rate = if (totalTotal > 0) ((collected / totalTotal) * 100).toInt() else 0

        val failedDisputed = duesList.count { it.status == "disputed" || it.status == "failed_retrying" } +
                paymentsList.count {
                    it.verificationStatus == PaymentVerificationStatus.FAILED_BOUNCED.name ||
                            it.verificationStatus == PaymentVerificationStatus.CLAIMED_UNCONFIRMED.name
                }

        UgharaniMetrics(
            totalOutstandingRupees = outstanding,
            overdueCount = overdue,
            totalCollectedRupees = collected,
            recoveryRatePercent = rate,
            failedOrDisputedCount = failedDisputed
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = UgharaniMetrics()
    )

    // UTR Verification state
    private val _searchedUtr = MutableStateFlow("")
    val searchedUtr = _searchedUtr.asStateFlow()

    private val _utrLookupResult = MutableStateFlow<PaymentRecordEntity?>(null)
    val utrLookupResult = _utrLookupResult.asStateFlow()

    private val _utrNotFound = MutableStateFlow(false)
    val utrNotFound = _utrNotFound.asStateFlow()

    // QR Diagnostics state
    private val _qrInputString = MutableStateFlow("")
    val qrInputString = _qrInputString.asStateFlow()

    private val _validationResult = MutableStateFlow<UpiValidationResult?>(null)
    val validationResult = _validationResult.asStateFlow()

    fun updateSearchedUtr(utr: String) {
        _searchedUtr.value = utr.trim()
        _utrNotFound.value = false
    }

    fun lookupUtr(utr: String) {
        val query = utr.trim()
        if (query.isEmpty()) return

        val found = payments.value.find { it.utrNumber?.equals(query, ignoreCase = true) == true }
        _utrLookupResult.value = found
        _utrNotFound.value = (found == null)
    }

    fun updatePaymentVerificationStatus(
        payment: PaymentRecordEntity,
        newStatus: PaymentVerificationStatus,
        notes: String
    ) {
        viewModelScope.launch {
            repository.updatePaymentStatus(payment, newStatus, notes)
            // Refresh lookup result
            _utrLookupResult.value = payment.copy(verificationStatus = newStatus.name, notes = notes)
        }
    }

    fun updateQrInputString(input: String) {
        _qrInputString.value = input
    }

    fun validateQrString(input: String) {
        val currentMerchantVpa = profile.value.upiId
        val result = UpiManager.validateAndParseUpiString(input, currentMerchantVpa)
        _validationResult.value = result
    }

    fun testWithSampleValidQr() {
        val sample = UpiPaymentData(
            payeeVpa = profile.value.upiId,
            payeeName = profile.value.businessName,
            amount = 14500.0,
            transactionNote = "Invoice #AUG-991 Silk Saree",
            transactionRef = "UGHR" + System.currentTimeMillis().toString().takeLast(10)
        )
        val uri = UpiManager.buildUpiUri(sample)
        _qrInputString.value = uri
        validateQrString(uri)
    }

    fun testWithSampleTamperedQr() {
        // A tampered QR where the fraudster swapped the merchant's UPI with their own VPA!
        val tamperedUri = "upi://pay?pa=scammer.account@okaxis&pn=Fake%20Support&am=14500.00&cu=INR&tn=Invoice%20Payment&tr=FAKE992819"
        _qrInputString.value = tamperedUri
        validateQrString(tamperedUri)
    }

    fun testWithSampleCorruptedQr() {
        // Missing required params
        val corrupted = "upi://pay?pn=ShriGanesh&am=0.00&cu=USD"
        _qrInputString.value = corrupted
        validateQrString(corrupted)
    }

    fun addCustomer(name: String, phone: String, notes: String) {
        viewModelScope.launch {
            repository.addCustomer(name, phone, notes)
        }
    }

    fun addDue(customerId: String, name: String, phone: String, amount: Double, dueDate: String, desc: String) {
        viewModelScope.launch {
            repository.addDue(customerId, name, phone, amount, dueDate, desc)
        }
    }

    fun recordPaymentReceived(
        due: DueEntity?,
        customerId: String,
        customerName: String,
        amount: Double,
        method: String,
        utrNumber: String?,
        status: PaymentVerificationStatus,
        failedReason: FailedReason? = null,
        notes: String = ""
    ) {
        viewModelScope.launch {
            repository.recordPayment(
                dueId = due?.id,
                customerId = customerId,
                customerName = customerName,
                amountRupees = amount,
                method = method,
                utrNumber = utrNumber,
                status = status,
                failedReason = failedReason,
                notes = notes
            )
        }
    }

    fun setLanguage(lang: String) {
        viewModelScope.launch {
            val current = profile.value
            repository.updateProfile(current.copy(language = lang))
        }
    }

    fun updateProfile(
        businessName: String,
        ownerName: String,
        phone: String,
        upiId: String,
        defaultTone: String
    ) {
        viewModelScope.launch {
            val current = profile.value
            repository.updateProfile(
                current.copy(
                    businessName = businessName.trim(),
                    ownerName = ownerName.trim(),
                    phone = phone.trim(),
                    upiId = upiId.trim(),
                    defaultTone = defaultTone
                )
            )
        }
    }
}
