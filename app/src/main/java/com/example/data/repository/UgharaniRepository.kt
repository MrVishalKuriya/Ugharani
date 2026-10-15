package com.example.data.repository

import com.example.auth.DemoAccounts
import com.example.data.daos.AppPreferenceDao
import com.example.data.daos.CustomerDao
import com.example.data.daos.DueDao
import com.example.data.daos.PaymentRecordDao
import com.example.data.daos.ProfileDao
import com.example.data.entities.AppPreferenceEntity
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.firstOrNull
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

import com.example.firebase.FirestoreManager

class UgharaniRepository(
    private val profileDao: ProfileDao,
    private val customerDao: CustomerDao,
    private val dueDao: DueDao,
    private val paymentRecordDao: PaymentRecordDao,
    private val appPreferenceDao: AppPreferenceDao,
    val firestoreManager: FirestoreManager? = null
) {

    fun getThemeModeFlow(): Flow<String?> = appPreferenceDao.getPreferenceFlow("theme_mode")

    suspend fun getStoredThemeMode(): String? = appPreferenceDao.getPreference("theme_mode")

    suspend fun saveThemeMode(mode: String) {
        appPreferenceDao.setPreference(AppPreferenceEntity("theme_mode", mode))
    }

    fun getProfileFlow(userId: String): Flow<ProfileEntity?> = profileDao.getProfileFlow(userId)

    fun getCustomersFlow(userId: String): Flow<List<CustomerEntity>> = customerDao.getAllCustomers(userId)

    fun getDuesFlow(userId: String): Flow<List<DueEntity>> = dueDao.getAllDues(userId)

    fun getPaymentsFlow(userId: String): Flow<List<PaymentRecordEntity>> = paymentRecordDao.getAllPayments(userId)

    suspend fun getProfile(userId: String): ProfileEntity? = profileDao.getProfile(userId)

    suspend fun updateProfile(profile: ProfileEntity) {
        profileDao.insertOrUpdate(profile)
        firestoreManager?.saveUserProfile(profile.id, profile)
    }

    suspend fun ensureProfileExists(
        userId: String,
        businessName: String,
        ownerName: String,
        phone: String,
        upiId: String
    ): ProfileEntity {
        val existing = profileDao.getProfile(userId)
        if (existing != null) return existing

        val newProfile = ProfileEntity(
            id = userId,
            businessName = businessName,
            ownerName = ownerName,
            phone = phone,
            upiId = upiId
        )
        profileDao.insertOrUpdate(newProfile)
        firestoreManager?.saveUserProfile(userId, newProfile)
        return newProfile
    }

    fun getDuesForCustomerFlow(userId: String, customerId: String): Flow<List<DueEntity>> =
        dueDao.getDuesForCustomer(userId, customerId)

    suspend fun addCustomer(
        userId: String,
        name: String,
        phone: String,
        notes: String = "",
        address: String = ""
    ): CustomerEntity {
        val cleanPhone = phone.trim().replace(" ", "").replace("-", "")
        val formattedPhone = if (cleanPhone.startsWith("+91")) cleanPhone else "+91${cleanPhone.removePrefix("+91")}"
        
        // Check for existing customer to prevent duplicate entry error
        val existing = customerDao.getCustomerByPhone(userId, formattedPhone)
        if (existing != null) {
            val updated = existing.copy(
                name = name.trim().ifBlank { existing.name },
                notes = if (notes.isNotBlank()) notes.trim() else existing.notes,
                address = if (address.isNotBlank()) address.trim() else existing.address,
                updatedAt = System.currentTimeMillis()
            )
            customerDao.updateCustomer(updated)
            firestoreManager?.saveCustomer(userId, updated)
            return updated
        }

        val customer = CustomerEntity(
            id = "cust_" + UUID.randomUUID().toString().take(12),
            userId = userId,
            name = name.trim(),
            whatsappNumber = formattedPhone,
            notes = notes.trim(),
            address = address.trim(),
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis()
        )
        customerDao.insertCustomer(customer)
        firestoreManager?.saveCustomer(userId, customer)
        return customer
    }

    suspend fun updateCustomer(customer: CustomerEntity) {
        val updated = customer.copy(updatedAt = System.currentTimeMillis())
        customerDao.updateCustomer(updated)
        firestoreManager?.saveCustomer(customer.userId, updated)
    }

    suspend fun deleteCustomer(customer: CustomerEntity) {
        dueDao.deleteDuesByCustomer(customer.userId, customer.id)
        paymentRecordDao.deletePaymentsByCustomer(customer.userId, customer.id)
        customerDao.deleteCustomer(customer)
        firestoreManager?.deleteCustomer(customer.userId, customer.id)
    }

    private val recentTxnMap = java.util.concurrent.ConcurrentHashMap<String, Long>()

    suspend fun addDue(
        userId: String,
        customerId: String,
        customerName: String,
        customerPhone: String,
        amountRupees: Double,
        dueDate: String,
        description: String,
        transactionType: String = "GIVE",
        billNumber: String? = null
    ): DueEntity {
        val safeAmount = if (amountRupees > 0) amountRupees else 0.0
        val dedupeKey = "$userId-$customerId-${(safeAmount * 100).toLong()}-$transactionType-$dueDate"
        val now = System.currentTimeMillis()
        val lastAttempt = recentTxnMap[dedupeKey]
        if (lastAttempt != null && (now - lastAttempt) < 3000L) {
            // Prevent duplicate insertion on rapid multiple taps
            return DueEntity(
                id = "due_debounced",
                userId = userId,
                customerId = customerId,
                customerName = customerName,
                customerPhone = customerPhone,
                amountPaise = (safeAmount * 100).toLong(),
                dueDate = dueDate,
                description = description,
                status = if (transactionType == "GET") "paid" else "pending",
                transactionRef = "DEBOUNCE",
                transactionType = transactionType
            )
        }
        recentTxnMap[dedupeKey] = now

        val txnRef = "UGHR" + System.currentTimeMillis().toString() + (100..999).random().toString()
        val due = DueEntity(
            id = "due_" + UUID.randomUUID().toString().take(12),
            userId = userId,
            customerId = customerId,
            customerName = customerName.trim(),
            customerPhone = customerPhone.trim(),
            amountPaise = (safeAmount * 100).toLong(),
            dueDate = dueDate.ifBlank { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) },
            description = description.trim(),
            status = if (transactionType == "GET") "paid" else "pending",
            transactionRef = txnRef,
            transactionType = transactionType,
            billNumber = billNumber?.trim()?.ifBlank { null },
            paidAt = if (transactionType == "GET") System.currentTimeMillis() else null,
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis()
        )
        dueDao.insertDue(due)
        firestoreManager?.saveDue(userId, due)
        return due
    }

    suspend fun recordCustomerLedgerPayment(
        userId: String,
        customerId: String,
        customerName: String,
        customerPhone: String,
        amountRupees: Double,
        date: String,
        notes: String,
        paymentMethod: String = "CASH"
    ): DueEntity {
        val safeAmount = if (amountRupees > 0) amountRupees else 0.0
        val dedupeKey = "$userId-$customerId-${(safeAmount * 100).toLong()}-GET-$date"
        val now = System.currentTimeMillis()
        val lastAttempt = recentTxnMap[dedupeKey]
        if (lastAttempt != null && (now - lastAttempt) < 3000L) {
            return DueEntity(
                id = "due_debounced",
                userId = userId,
                customerId = customerId,
                customerName = customerName,
                customerPhone = customerPhone,
                amountPaise = (safeAmount * 100).toLong(),
                dueDate = date,
                description = notes,
                status = "paid",
                transactionRef = "DEBOUNCE",
                transactionType = "GET"
            )
        }
        recentTxnMap[dedupeKey] = now

        val txnRef = "PAY" + System.currentTimeMillis().toString() + (100..999).random().toString()
        val paymentDue = DueEntity(
            id = "due_" + UUID.randomUUID().toString().take(12),
            userId = userId,
            customerId = customerId,
            customerName = customerName.trim(),
            customerPhone = customerPhone.trim(),
            amountPaise = (safeAmount * 100).toLong(),
            dueDate = date.ifBlank { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) },
            description = notes.trim().ifBlank { "જમા રકમ (Payment Received)" },
            status = "paid",
            transactionRef = txnRef,
            transactionType = "GET",
            billNumber = null,
            paidAt = System.currentTimeMillis(),
            createdAt = System.currentTimeMillis(),
            updatedAt = System.currentTimeMillis()
        )
        dueDao.insertDue(paymentDue)
        firestoreManager?.saveDue(userId, paymentDue)

        val record = PaymentRecordEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            dueId = paymentDue.id,
            customerId = customerId,
            customerName = customerName,
            amountPaise = (safeAmount * 100).toLong(),
            method = paymentMethod,
            utrNumber = null,
            verificationStatus = PaymentVerificationStatus.VERIFIED_RECEIVED.name,
            notes = notes,
            createdAt = System.currentTimeMillis()
        )
        paymentRecordDao.insertPayment(record)
        firestoreManager?.savePayment(userId, record)

        return paymentDue
    }

    suspend fun updateDue(due: DueEntity) {
        val updated = due.copy(updatedAt = System.currentTimeMillis())
        dueDao.updateDue(updated)
        firestoreManager?.saveDue(due.userId, updated)
    }

    suspend fun deleteDue(due: DueEntity) {
        dueDao.deleteDue(due)
        firestoreManager?.deleteDue(due.userId, due.id)
    }

    suspend fun deleteUserWorkspaceData(userId: String) {
        dueDao.deleteAllDuesForUser(userId)
        paymentRecordDao.deleteAllPaymentsForUser(userId)
        customerDao.deleteAllCustomersForUser(userId)
        profileDao.deleteProfile(userId)
    }

    suspend fun syncWithFirestore(userId: String) {
        try {
            val profile = profileDao.getProfile(userId)
            if (profile != null) {
                firestoreManager?.saveUserProfile(userId, profile)
            }

            val localCustomers = customerDao.getAllCustomers(userId).firstOrNull() ?: emptyList()
            for (c in localCustomers) {
                firestoreManager?.saveCustomer(userId, c)
            }

            val localDues = dueDao.getAllDues(userId).firstOrNull() ?: emptyList()
            for (d in localDues) {
                firestoreManager?.saveDue(userId, d)
            }

            val localPayments = paymentRecordDao.getAllPayments(userId).firstOrNull() ?: emptyList()
            for (p in localPayments) {
                firestoreManager?.savePayment(userId, p)
            }

            firestoreManager?.pullDataFromFirestore(
                userId = userId,
                onCustomer = { customerDao.insertCustomer(it) },
                onDue = { dueDao.insertDue(it) },
                onPayment = { paymentRecordDao.insertPayment(it) }
            )
        } catch (e: Exception) {
            android.util.Log.w("UgharaniRepository", "Sync with Firestore error: ${e.message}")
        }
    }

    suspend fun markOverdueDues(userId: String) {
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        dueDao.markOverdueDues(userId, today)
    }

    suspend fun recordPayment(
        userId: String,
        dueId: String?,
        customerId: String,
        customerName: String,
        amountRupees: Double,
        method: String,
        utrNumber: String?,
        status: PaymentVerificationStatus,
        failedReason: FailedReason? = null,
        notes: String = ""
    ): PaymentRecordEntity {
        val record = PaymentRecordEntity(
            id = UUID.randomUUID().toString(),
            userId = userId,
            dueId = dueId,
            customerId = customerId,
            customerName = customerName,
            amountPaise = (amountRupees * 100).toLong(),
            method = method,
            utrNumber = utrNumber?.trim(),
            verificationStatus = status.name,
            failedReasonCode = failedReason?.code,
            notes = notes,
            createdAt = System.currentTimeMillis()
        )
        paymentRecordDao.insertPayment(record)

        if (dueId != null) {
            when (status) {
                PaymentVerificationStatus.VERIFIED_RECEIVED -> {
                    dueDao.updateDueStatus(dueId, "paid", System.currentTimeMillis())
                }
                PaymentVerificationStatus.PENDING_SETTLEMENT -> {
                    dueDao.updateDueStatus(dueId, "pending", null)
                }
                PaymentVerificationStatus.CLAIMED_UNCONFIRMED -> {
                    dueDao.updateDueStatus(dueId, "disputed", null)
                }
                PaymentVerificationStatus.FAILED_BOUNCED, PaymentVerificationStatus.AUTO_REVERSED -> {
                    dueDao.updateDueStatus(dueId, "failed_retrying", null)
                }
                PaymentVerificationStatus.DISPUTED -> {
                    dueDao.updateDueStatus(dueId, "disputed", null)
                }
            }
        }

        return record
    }

    suspend fun updatePaymentStatus(
        payment: PaymentRecordEntity,
        newStatus: PaymentVerificationStatus,
        newNotes: String = payment.notes
    ) {
        val updated = payment.copy(
            verificationStatus = newStatus.name,
            notes = newNotes
        )
        paymentRecordDao.updatePayment(updated)

        payment.dueId?.let { dueId ->
            if (newStatus == PaymentVerificationStatus.VERIFIED_RECEIVED) {
                dueDao.updateDueStatus(dueId, "paid", System.currentTimeMillis())
            } else if (newStatus == PaymentVerificationStatus.FAILED_BOUNCED || newStatus == PaymentVerificationStatus.AUTO_REVERSED) {
                dueDao.updateDueStatus(dueId, "failed_retrying", null)
            } else if (newStatus == PaymentVerificationStatus.CLAIMED_UNCONFIRMED) {
                dueDao.updateDueStatus(dueId, "disputed", null)
            }
        }
    }

    suspend fun seedInitialDataForUserIfNeeded(
        userId: String,
        businessName: String,
        ownerName: String,
        phone: String,
        upiId: String
    ) {
        ensureProfileExists(userId, businessName, ownerName, phone, upiId)

        // Seed demonstration dues ONLY for Vishal's primary account, so new clients start completely clean!
        if (userId == DemoAccounts.VISHAL_GOOGLE.id) {
            val existing = customerDao.getCustomerByPhone(userId, "+919825123456")
            if (existing == null) {
                val c1 = CustomerEntity(
                    id = "cust_bhavik",
                    userId = userId,
                    name = "ભાવિક મહેતા (Bhavik Mehta)",
                    whatsappNumber = "+919825123456",
                    notes = "સુરત ટેક્સટાઇલ માર્કેટ - કપાસિયા ડીલર"
                )
                val c2 = CustomerEntity(
                    id = "cust_rajesh",
                    userId = userId,
                    name = "રાજેશભાઈ શાહ (Rajeshbhai Shah)",
                    whatsappNumber = "+919879112233",
                    notes = "અમદાવાદ કાપડ બજાર - હોલસેલ વેપારી"
                )
                val c3 = CustomerEntity(
                    id = "cust_kamlesh",
                    userId = userId,
                    name = "કમલેશભાઈ પ્રજાપતિ (Kamlesh Prajapati)",
                    whatsappNumber = "+919426554433",
                    notes = "રાજકોટ એન્જિનિયરિંગ પાર્ટ્સ"
                )
                val c4 = CustomerEntity(
                    id = "cust_suresh",
                    userId = userId,
                    name = "સુરેશ ચૌહાણ (Suresh Chauhan)",
                    whatsappNumber = "+919909887766",
                    notes = "વડોદરા જનરલ સ્ટોર"
                )
                val c5 = CustomerEntity(
                    id = "cust_aashish",
                    userId = userId,
                    name = "આશિષ (Aashish)",
                    whatsappNumber = "+919898012345",
                    notes = "અમદાવાદ રિટેલ શોપ"
                )

                customerDao.insertCustomer(c1)
                customerDao.insertCustomer(c2)
                customerDao.insertCustomer(c3)
                customerDao.insertCustomer(c4)
                customerDao.insertCustomer(c5)

                val dAashish = DueEntity(
                    id = "due_aashish",
                    userId = userId,
                    customerId = c5.id,
                    customerName = c5.name,
                    customerPhone = c5.whatsappNumber,
                    amountPaise = 20000, // ₹200
                    dueDate = "2026-10-15",
                    description = "કાપડ કટિંગ ચાર્જ (Fabric Cutting Charge)",
                    status = "pending",
                    transactionRef = "UGHR26101599",
                    createdAt = System.currentTimeMillis() - 86400000L
                )
                dueDao.insertDue(dAashish)

                val d1 = DueEntity(
                    id = "due_101",
                    userId = userId,
                    customerId = c1.id,
                    customerName = c1.name,
                    customerPhone = c1.whatsappNumber,
                    amountPaise = 2450000,
                    dueDate = "2026-09-25",
                    description = "સિલ્ક સાડી 50 પીસ ઇન્વોઇસ #S-842",
                    status = "overdue",
                    transactionRef = "UGHR26092501",
                    createdAt = System.currentTimeMillis() - 86400000L * 7
                )
                val d2 = DueEntity(
                    id = "due_102",
                    userId = userId,
                    customerId = c2.id,
                    customerName = c2.name,
                    customerPhone = c2.whatsappNumber,
                    amountPaise = 1580000,
                    dueDate = "2026-10-05",
                    description = "કોટન પ્રિન્ટ લોટ #C-311",
                    status = "pending",
                    transactionRef = "UGHR26092802",
                    createdAt = System.currentTimeMillis() - 86400000L * 2
                )
                val d3 = DueEntity(
                    id = "due_103",
                    userId = userId,
                    customerId = c3.id,
                    customerName = c3.name,
                    customerPhone = c3.whatsappNumber,
                    amountPaise = 820000,
                    dueDate = "2026-09-27",
                    description = "કાપડ કલર કેમિકલ ડાયઝ #K-109",
                    status = "disputed",
                    transactionRef = "UGHR26092703",
                    createdAt = System.currentTimeMillis() - 86400000L * 5
                )
                val d4 = DueEntity(
                    id = "due_104",
                    userId = userId,
                    customerId = c4.id,
                    customerName = c4.name,
                    customerPhone = c4.whatsappNumber,
                    amountPaise = 650000,
                    dueDate = "2026-09-28",
                    description = "પેકિંગ રોલ્સ અને બોક્સ #P-502",
                    status = "failed_retrying",
                    transactionRef = "UGHR26092804",
                    createdAt = System.currentTimeMillis() - 86400000L * 3
                )

                dueDao.insertDue(d1)
                dueDao.insertDue(d2)
                dueDao.insertDue(d3)
                dueDao.insertDue(d4)

                val p1 = PaymentRecordEntity(
                    id = "pay_claim_01",
                    userId = userId,
                    dueId = d3.id,
                    customerId = c3.id,
                    customerName = c3.name,
                    amountPaise = 820000,
                    method = "UPI_QR",
                    utrNumber = "426819283741",
                    verificationStatus = PaymentVerificationStatus.CLAIMED_UNCONFIRMED.name,
                    notes = "Customer says amount debited from Google Pay. Awaiting merchant bank statement credit.",
                    createdAt = System.currentTimeMillis() - 86400000L * 1
                )
                val p2 = PaymentRecordEntity(
                    id = "pay_fail_02",
                    userId = userId,
                    dueId = d4.id,
                    customerId = c4.id,
                    customerName = c4.name,
                    amountPaise = 650000,
                    method = "UPI_QR",
                    utrNumber = "426788192300",
                    verificationStatus = PaymentVerificationStatus.FAILED_BOUNCED.name,
                    failedReasonCode = FailedReason.BANK_SERVER_DOWN.code,
                    notes = "Declined with NPCI code U19: Payer's issuing bank server timed out. Retry requested.",
                    createdAt = System.currentTimeMillis() - 86400000L * 2
                )
                val p3 = PaymentRecordEntity(
                    id = "pay_verified_03",
                    userId = userId,
                    dueId = null,
                    customerId = c1.id,
                    customerName = c1.name,
                    amountPaise = 1200000,
                    method = "UPI_QR",
                    utrNumber = "426599112233",
                    verificationStatus = PaymentVerificationStatus.VERIFIED_RECEIVED.name,
                    notes = "Instant PhonePe QR credit received at HDFC Bank account.",
                    createdAt = System.currentTimeMillis() - 86400000L * 4
                )

                paymentRecordDao.insertPayment(p1)
                paymentRecordDao.insertPayment(p2)
                paymentRecordDao.insertPayment(p3)
            }
        }
    }
}
