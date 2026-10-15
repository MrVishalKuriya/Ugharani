package com.example.data.entities

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "payments",
    indices = [
        Index(value = ["customerId"]),
        Index(value = ["userId", "customerId"]),
        Index(value = ["dueId"]),
        Index(value = ["utrNumber"]),
        Index(value = ["verificationStatus"]),
        Index(value = ["createdAt"])
    ],
    foreignKeys = [
        ForeignKey(
            entity = CustomerEntity::class,
            parentColumns = ["id"],
            childColumns = ["customerId"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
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
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    val amountInRupees: Double
        get() = amountPaise / 100.0
}
