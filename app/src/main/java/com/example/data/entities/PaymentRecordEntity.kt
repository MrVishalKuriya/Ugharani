package com.example.data.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "payments")
data class PaymentRecordEntity(
    @PrimaryKey
    val id: String,
    val userId: String, // Scoped strictly to merchant client account
    val dueId: String?,
    val customerId: String,
    val customerName: String,
    val amountPaise: Long,
    val method: String, // 'UPI_QR', 'CASH', 'BANK_TRANSFER', 'CHEQUE'
    val utrNumber: String?, // 12-digit NPCI bank reference (e.g. 426819283741)
    val verificationStatus: String, // 'VERIFIED_RECEIVED', 'PENDING_SETTLEMENT', 'CLAIMED_UNCONFIRMED', 'FAILED_BOUNCED', 'AUTO_REVERSED', 'DISPUTED'
    val failedReasonCode: String? = null, // e.g. 'U19', 'ZM', 'U30'
    val notes: String = "",
    val createdAt: Long = System.currentTimeMillis()
) {
    val amountInRupees: Double
        get() = amountPaise / 100.0
}
