package com.example.data.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "profiles")
data class ProfileEntity(
    @PrimaryKey
    val id: String = "merchant_primary",
    val businessName: String = "શ્રી ગણેશ ટેક્સટાઇલ્સ (Shri Ganesh Textiles)",
    val ownerName: String = "વિશાલ પટેલ (Vishal Patel)",
    val phone: String = "+919876543210",
    val language: String = "gu", // 'gu', 'hi', 'en'
    val upiId: String = "vishal.patel@okhdfcbank",
    val plan: String = "pro", // 'free', 'pro', 'business'
    val reminderDaysBefore: Int = 2,
    val reminderGapDays: Int = 3,
    val maxOverdueReminders: Int = 3,
    val defaultTone: String = "polite", // 'polite', 'friendly', 'firm'
    val themeMode: String = "SYSTEM", // 'LIGHT', 'DARK', 'SYSTEM'
    val onboarded: Boolean = true,
    val updatedAt: Long = System.currentTimeMillis()
)
