package com.example.data.entities

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "dues",
    indices = [
        Index(value = ["customerId"]),
        Index(value = ["userId", "customerId"]),
        Index(value = ["userId", "status"]),
        Index(value = ["userId", "transactionType"]),
        Index(value = ["dueDate"]),
        Index(value = ["transactionRef"], unique = true),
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
data class DueEntity(
    @PrimaryKey
    val id: String,
    val userId: String, // Scoped strictly to merchant client account
    val customerId: String,
    val customerName: String,
    val customerPhone: String,
    val amountPaise: Long, // amount in paise (₹100 = 10000 paise)
    val dueDate: String,   // YYYY-MM-DD
    val description: String,
    val status: String,    // 'pending', 'overdue', 'paid', 'disputed', 'failed_retrying'
    val transactionRef: String, // unique UPI transaction ref
    val transactionType: String = "GIVE", // 'GIVE' (ઉધાર - Credit Given) or 'GET' (જમા - Payment Received)
    val billNumber: String? = null,
    val paidAt: Long? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    val amountInRupees: Double
        get() = amountPaise / 100.0

    val isGive: Boolean
        get() = transactionType == "GIVE"

    val isGet: Boolean
        get() = transactionType == "GET"
}
