package com.example.supabase

import org.json.JSONObject

/**
 * Supabase Profiles table DTO
 */
data class SupabaseProfileDto(
    val id: String,
    val businessName: String?,
    val ownerName: String?,
    val phone: String?,
    val language: String,
    val upiId: String?,
    val plan: String,
    val reminderDaysBefore: Int,
    val reminderGapDays: Int,
    val maxOverdueReminders: Int,
    val defaultTone: String,
    val onboarded: Boolean
) {
    fun toJson(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("business_name", businessName ?: JSONObject.NULL)
            put("owner_name", ownerName ?: JSONObject.NULL)
            put("phone", phone ?: JSONObject.NULL)
            put("language", language)
            put("upi_id", upiId ?: JSONObject.NULL)
            put("plan", plan)
            put("reminder_days_before", reminderDaysBefore)
            put("reminder_gap_days", reminderGapDays)
            put("max_overdue_reminders", maxOverdueReminders)
            put("default_tone", defaultTone)
            put("onboarded", onboarded)
        }
    }

    companion object {
        fun fromJson(json: JSONObject): SupabaseProfileDto {
            return SupabaseProfileDto(
                id = json.optString("id"),
                businessName = json.optString("business_name").ifEmpty { null },
                ownerName = json.optString("owner_name").ifEmpty { null },
                phone = json.optString("phone").ifEmpty { null },
                language = json.optString("language", "gu"),
                upiId = json.optString("upi_id").ifEmpty { null },
                plan = json.optString("plan", "free"),
                reminderDaysBefore = json.optInt("reminder_days_before", 2),
                reminderGapDays = json.optInt("reminder_gap_days", 3),
                maxOverdueReminders = json.optInt("max_overdue_reminders", 3),
                defaultTone = json.optString("default_tone", "polite"),
                onboarded = json.optBoolean("onboarded", false)
            )
        }
    }
}

/**
 * Supabase Customers table DTO
 */
data class SupabaseCustomerDto(
    val id: String,
    val userId: String,
    val name: String,
    val whatsappNumber: String,
    val notes: String?,
    val optedOut: Boolean
) {
    fun toJson(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("user_id", userId)
            put("name", name)
            put("whatsapp_number", whatsappNumber)
            put("notes", notes ?: JSONObject.NULL)
            put("opted_out", optedOut)
        }
    }

    companion object {
        fun fromJson(json: JSONObject): SupabaseCustomerDto {
            return SupabaseCustomerDto(
                id = json.optString("id"),
                userId = json.optString("user_id"),
                name = json.optString("name"),
                whatsappNumber = json.optString("whatsapp_number"),
                notes = json.optString("notes").ifEmpty { null },
                optedOut = json.optBoolean("opted_out", false)
            )
        }
    }
}

/**
 * Supabase Dues table DTO
 */
data class SupabaseDueDto(
    val id: String,
    val userId: String,
    val customerId: String,
    val amountPaise: Long,
    val dueDate: String,
    val description: String?,
    val status: String,
    val razorpayLinkId: String? = null,
    val razorpayLinkUrl: String? = null,
    val paidAt: String? = null
) {
    fun toJson(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("user_id", userId)
            put("customer_id", customerId)
            put("amount_paise", amountPaise)
            put("due_date", dueDate)
            put("description", description ?: JSONObject.NULL)
            put("status", status)
            put("razorpay_link_id", razorpayLinkId ?: JSONObject.NULL)
            put("razorpay_link_url", razorpayLinkUrl ?: JSONObject.NULL)
            put("paid_at", paidAt ?: JSONObject.NULL)
        }
    }

    companion object {
        fun fromJson(json: JSONObject): SupabaseDueDto {
            return SupabaseDueDto(
                id = json.optString("id"),
                userId = json.optString("user_id"),
                customerId = json.optString("customer_id"),
                amountPaise = json.optLong("amount_paise", 0L),
                dueDate = json.optString("due_date"),
                description = json.optString("description").ifEmpty { null },
                status = json.optString("status", "pending"),
                razorpayLinkId = json.optString("razorpay_link_id").ifEmpty { null },
                razorpayLinkUrl = json.optString("razorpay_link_url").ifEmpty { null },
                paidAt = json.optString("paid_at").ifEmpty { null }
            )
        }
    }
}

/**
 * Supabase Payments table DTO
 */
data class SupabasePaymentDto(
    val id: String,
    val userId: String,
    val dueId: String?,
    val amountPaise: Long,
    val method: String?,
    val razorpayPaymentId: String? // holds UTR or bank reference ID
) {
    fun toJson(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("user_id", userId)
            put("due_id", dueId ?: JSONObject.NULL)
            put("amount_paise", amountPaise)
            put("method", method ?: "UPI_QR")
            put("razorpay_payment_id", razorpayPaymentId ?: JSONObject.NULL)
        }
    }

    companion object {
        fun fromJson(json: JSONObject): SupabasePaymentDto {
            return SupabasePaymentDto(
                id = json.optString("id"),
                userId = json.optString("user_id"),
                dueId = json.optString("due_id").ifEmpty { null },
                amountPaise = json.optLong("amount_paise", 0L),
                method = json.optString("method", "UPI_QR"),
                razorpayPaymentId = json.optString("razorpay_payment_id").ifEmpty { null }
            )
        }
    }
}

/**
 * Result of Supabase Sync Operation
 */
data class SupabaseSyncResult(
    val isSuccess: Boolean,
    val message: String,
    val customersSynced: Int = 0,
    val duesSynced: Int = 0,
    val paymentsSynced: Int = 0,
    val latencyMs: Long = 0L,
    val timestamp: Long = System.currentTimeMillis()
)
