package com.example.data.daos

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.example.data.entities.PaymentRecordEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface PaymentRecordDao {
    @Query("SELECT * FROM payments WHERE userId = :userId ORDER BY createdAt DESC")
    fun getAllPayments(userId: String): Flow<List<PaymentRecordEntity>>

    @Query("SELECT * FROM payments WHERE userId = :userId AND customerId = :customerId ORDER BY createdAt DESC")
    fun getPaymentsForCustomer(userId: String, customerId: String): Flow<List<PaymentRecordEntity>>

    @Query("SELECT * FROM payments WHERE userId = :userId AND verificationStatus = :status ORDER BY createdAt DESC")
    fun getPaymentsByVerificationStatus(userId: String, status: String): Flow<List<PaymentRecordEntity>>

    @Query("SELECT COALESCE(SUM(amountPaise), 0) FROM payments WHERE userId = :userId AND verificationStatus = 'VERIFIED_RECEIVED'")
    fun getTotalPaymentsPaise(userId: String): Flow<Long>

    @Query("SELECT COALESCE(SUM(amountPaise), 0) FROM payments WHERE userId = :userId AND customerId = :customerId AND verificationStatus = 'VERIFIED_RECEIVED'")
    fun getTotalPaymentsPaiseForCustomer(userId: String, customerId: String): Flow<Long>

    @Query("SELECT * FROM payments WHERE userId = :userId AND utrNumber = :utr LIMIT 1")
    suspend fun getPaymentByUtr(userId: String, utr: String): PaymentRecordEntity?

    @Query("SELECT * FROM payments WHERE userId = :userId AND dueId = :dueId LIMIT 1")
    suspend fun getPaymentByDueId(userId: String, dueId: String): PaymentRecordEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPayment(payment: PaymentRecordEntity)

    @Update
    suspend fun updatePayment(payment: PaymentRecordEntity)

    @Delete
    suspend fun deletePayment(payment: PaymentRecordEntity)

    @Query("DELETE FROM payments WHERE userId = :userId AND customerId = :customerId")
    suspend fun deletePaymentsByCustomer(userId: String, customerId: String)

    @Query("DELETE FROM payments WHERE userId = :userId")
    suspend fun deleteAllPaymentsForUser(userId: String)
}
