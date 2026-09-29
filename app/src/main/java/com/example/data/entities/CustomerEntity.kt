package com.example.data.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "customers")
data class CustomerEntity(
    @PrimaryKey
    val id: String,
    val userId: String, // Scoped strictly to merchant client account
    val name: String,
    val whatsappNumber: String, // format: +919876543210
    val notes: String = "",
    val optedOut: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)
