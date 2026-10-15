package com.example.data.daos

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import com.example.data.entities.DueEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface DueDao {
    @Query("SELECT * FROM dues WHERE userId = :userId ORDER BY createdAt DESC")
    fun getAllDues(userId: String): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE userId = :userId AND status = :status ORDER BY createdAt DESC")
    fun getDuesByStatus(userId: String, status: String): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE userId = :userId AND customerId = :customerId ORDER BY createdAt DESC")
    fun getDuesForCustomer(userId: String, customerId: String): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE userId = :userId AND id = :id LIMIT 1")
    suspend fun getDueById(userId: String, id: String): DueEntity?

    @Query("SELECT * FROM dues WHERE userId = :userId AND transactionRef = :txnRef LIMIT 1")
    suspend fun getDueByTxnRef(userId: String, txnRef: String): DueEntity?

    @Query("SELECT COALESCE(SUM(amountPaise), 0) FROM dues WHERE userId = :userId AND status IN ('pending', 'overdue', 'disputed')")
    fun getTotalPendingPaise(userId: String): Flow<Long>

    @Query("SELECT COALESCE(SUM(amountPaise), 0) FROM dues WHERE userId = :userId AND customerId = :customerId AND status IN ('pending', 'overdue', 'disputed')")
    fun getTotalPendingPaiseForCustomer(userId: String, customerId: String): Flow<Long>

    @Query("SELECT COALESCE(SUM(amountPaise), 0) FROM dues WHERE userId = :userId AND status = 'paid'")
    fun getTotalCollectedPaise(userId: String): Flow<Long>

    @Query("SELECT COUNT(*) FROM dues WHERE userId = :userId AND status = 'overdue'")
    fun getOverdueCount(userId: String): Flow<Int>

    @Query("SELECT * FROM dues WHERE userId = :userId AND dueDate LIKE :yearMonthPrefix || '%' ORDER BY dueDate DESC")
    fun getDuesForMonth(userId: String, yearMonthPrefix: String): Flow<List<DueEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDue(due: DueEntity)

    @Update
    suspend fun updateDue(due: DueEntity)

    @Delete
    suspend fun deleteDue(due: DueEntity)

    @Query("UPDATE dues SET status = 'overdue' WHERE userId = :userId AND status = 'pending' AND dueDate < :currentDate")
    suspend fun markOverdueDues(userId: String, currentDate: String)

    @Query("UPDATE dues SET status = :newStatus, paidAt = :paidAt, updatedAt = :updatedAt WHERE id = :id")
    suspend fun updateDueStatus(id: String, newStatus: String, paidAt: Long?, updatedAt: Long = System.currentTimeMillis())

    @Query("DELETE FROM dues WHERE userId = :userId AND customerId = :customerId")
    suspend fun deleteDuesByCustomer(userId: String, customerId: String)

    @Query("DELETE FROM dues WHERE userId = :userId")
    suspend fun deleteAllDuesForUser(userId: String)
}
