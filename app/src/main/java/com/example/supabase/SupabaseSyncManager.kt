package com.example.supabase

import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.example.data.repository.UgharaniRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext

object SupabaseSyncManager {

    private val _isSyncing = MutableStateFlow(false)
    val isSyncing = _isSyncing.asStateFlow()

    private val _lastSyncResult = MutableStateFlow<SupabaseSyncResult?>(null)
    val lastSyncResult = _lastSyncResult.asStateFlow()

    private val _connectionStatus = MutableStateFlow<Pair<Boolean, Long>?>(null)
    val connectionStatus = _connectionStatus.asStateFlow()

    suspend fun checkConnection(): Pair<Boolean, Long> {
        val result = SupabaseApiClient.testConnection()
        _connectionStatus.value = result
        return result
    }

    suspend fun syncAll(
        profile: ProfileEntity,
        customers: List<CustomerEntity>,
        dues: List<DueEntity>,
        payments: List<PaymentRecordEntity>
    ): SupabaseSyncResult = withContext(Dispatchers.IO) {
        _isSyncing.value = true
        val start = System.currentTimeMillis()

        try {
            // 1. Profile DTO
            val profileDto = SupabaseProfileDto(
                id = profile.id,
                businessName = profile.businessName,
                ownerName = profile.ownerName,
                phone = profile.phone,
                language = profile.language,
                upiId = profile.upiId,
                plan = profile.plan,
                reminderDaysBefore = profile.reminderDaysBefore,
                reminderGapDays = profile.reminderGapDays,
                maxOverdueReminders = profile.maxOverdueReminders,
                defaultTone = profile.defaultTone,
                onboarded = profile.onboarded
            )
            val profileSuccess = SupabaseApiClient.upsertProfile(profileDto)

            // 2. Customers DTOs
            val customerDtos = customers.map {
                SupabaseCustomerDto(
                    id = it.id,
                    userId = profile.id,
                    name = it.name,
                    whatsappNumber = it.whatsappNumber,
                    notes = it.notes,
                    optedOut = it.optedOut
                )
            }
            val customersSuccess = SupabaseApiClient.upsertCustomers(customerDtos)

            // 3. Dues DTOs
            val dueDtos = dues.map {
                SupabaseDueDto(
                    id = it.id,
                    userId = profile.id,
                    customerId = it.customerId,
                    amountPaise = it.amountPaise,
                    dueDate = it.dueDate,
                    description = it.description,
                    status = it.status,
                    razorpayLinkId = null,
                    razorpayLinkUrl = null,
                    paidAt = it.paidAt?.toString()
                )
            }
            val duesSuccess = SupabaseApiClient.upsertDues(dueDtos)

            // 4. Payments DTOs
            val paymentDtos = payments.map {
                SupabasePaymentDto(
                    id = it.id,
                    userId = profile.id,
                    dueId = it.dueId,
                    amountPaise = it.amountPaise,
                    method = it.method,
                    razorpayPaymentId = it.utrNumber
                )
            }
            val paymentsSuccess = SupabaseApiClient.upsertPayments(paymentDtos)

            val latency = System.currentTimeMillis() - start
            val overallSuccess = profileSuccess || customersSuccess || duesSuccess || paymentsSuccess

            val result = SupabaseSyncResult(
                isSuccess = overallSuccess,
                message = if (overallSuccess) "Supabase ક્લાઉડ સાથે સિંક સફળ!" else "Supabase સાથે સિંક કરવામાં સમસ્યા આવી.",
                customersSynced = customerDtos.size,
                duesSynced = dueDtos.size,
                paymentsSynced = paymentDtos.size,
                latencyMs = latency
            )
            _lastSyncResult.value = result
            _isSyncing.value = false
            result
        } catch (e: Exception) {
            val latency = System.currentTimeMillis() - start
            val result = SupabaseSyncResult(
                isSuccess = false,
                message = "Error: ${e.localizedMessage ?: "Unknown error"}",
                latencyMs = latency
            )
            _lastSyncResult.value = result
            _isSyncing.value = false
            result
        }
    }
}
