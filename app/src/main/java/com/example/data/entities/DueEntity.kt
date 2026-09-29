package com.example.data.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "dues")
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
    val paidAt: Long? = null,
    val createdAt: Long = System.currentTimeMillis()
) {
    val amountInRupees: Double
        get() = amountPaise / 100.0
}
