package com.example.data.entities

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "customers",
    indices = [
        Index(value = ["userId"]),
        Index(value = ["userId", "whatsappNumber"]),
        Index(value = ["userId", "name"]),
        Index(value = ["createdAt"])
    ]
)
data class CustomerEntity(
    @PrimaryKey
    val id: String,
    val userId: String, // Scoped strictly to merchant client account
    val name: String,
    val whatsappNumber: String, // format: +919876543210
    val notes: String = "",
    val address: String = "",
    val creditLimitPaise: Long = 0L,
    val optedOut: Boolean = false,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
) {
    val creditLimitRupees: Double
        get() = creditLimitPaise / 100.0
}
