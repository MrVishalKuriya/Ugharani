package com.example.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.auth.AuthManager
import com.example.auth.UserAccount
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.example.data.repository.UgharaniRepository
import com.example.ui.theme.ThemeManager
import com.example.ui.theme.ThemeMode
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import com.example.upi.UpiManager
import com.example.upi.UpiPaymentData
import com.example.upi.UpiValidationResult
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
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

@OptIn(ExperimentalCoroutinesApi::class)
class UgharaniViewModel(
    val repository: UgharaniRepository,
    val authManager: AuthManager,
    val themeManager: ThemeManager
) : ViewModel() {

    val currentUser: StateFlow<UserAccount?> = authManager.currentUser
    val registeredAccounts: StateFlow<List<UserAccount>> = authManager.registeredAccounts
    val themeMode: StateFlow<ThemeMode> = themeManager.themeMode

    fun setThemeMode(mode: ThemeMode) {
        themeManager.setThemeMode(mode)
    }

    fun toggleLightDark(currentIsDark: Boolean) {
        themeManager.toggleLightDark(currentIsDark)
    }

    init {
        viewModelScope.launch {
            authManager.currentUser.collect { user ->
                if (user != null) {
                    repository.seedInitialDataForUserIfNeeded(
                        userId = user.id,
                        businessName = user.businessName,
                        ownerName = user.displayName,
                        phone = "+919876543210",
                        upiId = user.upiId
                    )
                    repository.markOverdueDues(user.id)
                }
            }
        }
    }

    private fun currentUserId(): String {
        return authManager.currentUser.value?.id ?: "usr_guest"
    }

    val profile: StateFlow<ProfileEntity> = authManager.currentUser
        .flatMapLatest { user ->
            if (user == null) {
                flowOf(ProfileEntity())
            } else {
                repository.getProfileFlow(user.id).map {
                    it ?: ProfileEntity(
                        id = user.id,
                        businessName = user.businessName,
                        ownerName = user.displayName,
                        upiId = user.upiId
                    )
                }
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = ProfileEntity()
        )

    val customers: StateFlow<List<CustomerEntity>> = authManager.currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(emptyList()) else repository.getCustomersFlow(user.id)
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

    val dues: StateFlow<List<DueEntity>> = authManager.currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(emptyList()) else repository.getDuesFlow(user.id)
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5000),
            initialValue = emptyList()
        )

    val payments: StateFlow<List<PaymentRecordEntity>> = authManager.currentUser
        .flatMapLatest { user ->
            if (user == null) flowOf(emptyList()) else repository.getPaymentsFlow(user.id)
        }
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
        val tamperedUri = "upi://pay?pa=scammer.account@okaxis&pn=Fake%20Support&am=14500.00&cu=INR&tn=Invoice%20Payment&tr=FAKE992819"
        _qrInputString.value = tamperedUri
        validateQrString(tamperedUri)
    }

    fun testWithSampleCorruptedQr() {
        val corrupted = "upi://pay?pn=ShriGanesh&am=0.00&cu=USD"
        _qrInputString.value = corrupted
        validateQrString(corrupted)
    }

    fun addCustomer(name: String, phone: String, notes: String) {
        viewModelScope.launch {
            val uid = currentUserId()
            repository.addCustomer(uid, name, phone, notes)
        }
    }

    fun addDue(customerId: String, name: String, phone: String, amount: Double, dueDate: String, desc: String) {
        viewModelScope.launch {
            val uid = currentUserId()
            repository.addDue(uid, customerId, name, phone, amount, dueDate, desc)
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
            val uid = currentUserId()
            repository.recordPayment(
                userId = uid,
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

    fun switchClientAccount(account: UserAccount) {
        authManager.switchUser(account)
    }

    fun loginWithGoogle(email: String, displayName: String, businessName: String = "", upiId: String = "") {
        authManager.loginWithGoogleAccount(email, displayName, businessName, upiId)
    }

    fun createNewClient(businessName: String, ownerName: String, email: String, upiId: String) {
        authManager.createNewClientAccount(businessName, ownerName, email, upiId)
    }

    fun signOut() {
        authManager.signOut()
    }
}
