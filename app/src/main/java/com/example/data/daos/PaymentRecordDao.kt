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
    @Query("SELECT * FROM payments ORDER BY createdAt DESC")
    fun getAllPayments(): Flow<List<PaymentRecordEntity>>

    @Query("SELECT * FROM payments WHERE verificationStatus = :status ORDER BY createdAt DESC")
    fun getPaymentsByVerificationStatus(status: String): Flow<List<PaymentRecordEntity>>

    @Query("SELECT * FROM payments WHERE utrNumber = :utr LIMIT 1")
    suspend fun getPaymentByUtr(utr: String): PaymentRecordEntity?

    @Query("SELECT * FROM payments WHERE dueId = :dueId LIMIT 1")
    suspend fun getPaymentByDueId(dueId: String): PaymentRecordEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertPayment(payment: PaymentRecordEntity)

    @Update
    suspend fun updatePayment(payment: PaymentRecordEntity)

    @Delete
    suspend fun deletePayment(payment: PaymentRecordEntity)
}
