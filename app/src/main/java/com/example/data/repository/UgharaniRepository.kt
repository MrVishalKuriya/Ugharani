package com.example.data.repository

import com.example.data.daos.CustomerDao
import com.example.data.daos.DueDao
import com.example.data.daos.PaymentRecordDao
import com.example.data.daos.ProfileDao
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import kotlinx.coroutines.flow.Flow
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

class UgharaniRepository(
    private val profileDao: ProfileDao,
    private val customerDao: CustomerDao,
    private val dueDao: DueDao,
    private val paymentRecordDao: PaymentRecordDao
) {
    val profileFlow: Flow<ProfileEntity?> = profileDao.getProfileFlow()
    val customersFlow: Flow<List<CustomerEntity>> = customerDao.getAllCustomers()
    val duesFlow: Flow<List<DueEntity>> = dueDao.getAllDues()
    val paymentsFlow: Flow<List<PaymentRecordEntity>> = paymentRecordDao.getAllPayments()

    suspend fun getProfile(): ProfileEntity {
        return profileDao.getProfile() ?: ProfileEntity().also {
            profileDao.insertOrUpdate(it)
        }
    }

    suspend fun updateProfile(profile: ProfileEntity) {
        profileDao.insertOrUpdate(profile)
    }

    suspend fun addCustomer(name: String, phone: String, notes: String): CustomerEntity {
        val formattedPhone = if (phone.startsWith("+91")) phone else "+91${phone.trim().removePrefix("+91")}"
        val customer = CustomerEntity(
            id = UUID.randomUUID().toString(),
            name = name.trim(),
            whatsappNumber = formattedPhone,
            notes = notes.trim()
        )
        customerDao.insertCustomer(customer)
        return customer
    }

    suspend fun updateCustomer(customer: CustomerEntity) {
        customerDao.updateCustomer(customer)
    }

    suspend fun deleteCustomer(customer: CustomerEntity) {
        customerDao.deleteCustomer(customer)
    }

    suspend fun addDue(
        customerId: String,
        customerName: String,
        customerPhone: String,
        amountRupees: Double,
        dueDate: String,
        description: String
    ): DueEntity {
        val txnRef = "UGHR" + System.currentTimeMillis().toString().takeLast(10)
        val due = DueEntity(
            id = UUID.randomUUID().toString(),
            customerId = customerId,
            customerName = customerName,
            customerPhone = customerPhone,
            amountPaise = (amountRupees * 100).toLong(),
            dueDate = dueDate,
            description = description,
            status = "pending",
            transactionRef = txnRef,
            createdAt = System.currentTimeMillis()
        )
        dueDao.insertDue(due)
        return due
    }

    suspend fun updateDue(due: DueEntity) {
        dueDao.updateDue(due)
    }

    suspend fun deleteDue(due: DueEntity) {
        dueDao.deleteDue(due)
    }

    suspend fun markOverdueDues() {
        val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        dueDao.markOverdueDues(today)
    }

    /**
     * Records a payment and updates the corresponding due status
     */
    suspend fun recordPayment(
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

    /**
     * Reconciles an existing payment record (e.g. customer submitted UTR, merchant verifies bank credit)
     */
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

    suspend fun seedInitialDataIfNeeded() {
        if (profileDao.getProfile() == null) {
            val profile = ProfileEntity()
            profileDao.insertOrUpdate(profile)
        }

        // Check if customers already exist
        val existingCust = customerDao.getCustomerByPhone("+919825123456")
        if (existingCust == null) {
            val c1 = CustomerEntity(
                id = "cust_bhavik",
                name = "ભાવિક મહેતા (Bhavik Mehta)",
                whatsappNumber = "+919825123456",
                notes = "સુરત ટેક્સટાઇલ માર્કેટ - કપાસિયા ડીલર"
            )
            val c2 = CustomerEntity(
                id = "cust_rajesh",
                name = "રાજેશભાઈ શાહ (Rajeshbhai Shah)",
                whatsappNumber = "+919879112233",
                notes = "અમદાવાદ કાપડ બજાર - હોલસેલ વેપારી"
            )
            val c3 = CustomerEntity(
                id = "cust_kamlesh",
                name = "કમલેશભાઈ પ્રજાપતિ (Kamlesh Prajapati)",
                whatsappNumber = "+919426554433",
                notes = "રાજકોટ એન્જિનિયરિંગ પાર્ટ્સ"
            )
            val c4 = CustomerEntity(
                id = "cust_suresh",
                name = "સુરેશ ચૌહાણ (Suresh Chauhan)",
                whatsappNumber = "+919909887766",
                notes = "વડોદરા જનરલ સ્ટોર"
            )

            customerDao.insertCustomer(c1)
            customerDao.insertCustomer(c2)
            customerDao.insertCustomer(c3)
            customerDao.insertCustomer(c4)

            // Dues
            val d1 = DueEntity(
                id = "due_101",
                customerId = c1.id,
                customerName = c1.name,
                customerPhone = c1.whatsappNumber,
                amountPaise = 2450000, // ₹24,500
                dueDate = "2026-09-25", // Overdue
                description = "સિલ્ક સાડી 50 પીસ ઇન્વોઇસ #S-842",
                status = "overdue",
                transactionRef = "UGHR26092501",
                createdAt = System.currentTimeMillis() - 86400000L * 7
            )
            val d2 = DueEntity(
                id = "due_102",
                customerId = c2.id,
                customerName = c2.name,
                customerPhone = c2.whatsappNumber,
                amountPaise = 1580000, // ₹15,800
                dueDate = "2026-10-05", // Pending
                description = "કોટન પ્રિન્ટ લોટ #C-311",
                status = "pending",
                transactionRef = "UGHR26092802",
                createdAt = System.currentTimeMillis() - 86400000L * 2
            )
            val d3 = DueEntity(
                id = "due_103",
                customerId = c3.id,
                customerName = c3.name,
                customerPhone = c3.whatsappNumber,
                amountPaise = 820000, // ₹8,200
                dueDate = "2026-09-27",
                description = "કાપડ કલર કેમિકલ ડાયઝ #K-109",
                status = "disputed", // Missing payment confirmation / customer claimed paid
                transactionRef = "UGHR26092703",
                createdAt = System.currentTimeMillis() - 86400000L * 5
            )
            val d4 = DueEntity(
                id = "due_104",
                customerId = c4.id,
                customerName = c4.name,
                customerPhone = c4.whatsappNumber,
                amountPaise = 650000, // ₹6,500
                dueDate = "2026-09-28",
                description = "પેકિંગ રોલ્સ અને બોક્સ #P-502",
                status = "failed_retrying", // Failed transaction
                transactionRef = "UGHR26092804",
                createdAt = System.currentTimeMillis() - 86400000L * 3
            )

            dueDao.insertDue(d1)
            dueDao.insertDue(d2)
            dueDao.insertDue(d3)
            dueDao.insertDue(d4)

            // Seed Payments with specific test cases for:
            // 1. Missing payment confirmation with 12-digit UTR (CLAIMED_UNCONFIRMED)
            // 2. Failed transaction with NPCI Bank Server Down code (FAILED_BOUNCED)
            // 3. Fully verified payment with UTR (VERIFIED_RECEIVED)
            val p1 = PaymentRecordEntity(
                id = "pay_claim_01",
                dueId = d3.id,
                customerId = c3.id,
                customerName = c3.name,
                amountPaise = 820000,
                method = "UPI_QR",
                utrNumber = "426819283741", // 12-digit UTR claimed by customer
                verificationStatus = PaymentVerificationStatus.CLAIMED_UNCONFIRMED.name,
                notes = "Customer says amount debited from Google Pay. Awaiting merchant bank statement credit.",
                createdAt = System.currentTimeMillis() - 86400000L * 1
            )
            val p2 = PaymentRecordEntity(
                id = "pay_fail_02",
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
