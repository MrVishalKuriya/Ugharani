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

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDue(due: DueEntity)

    @Update
    suspend fun updateDue(due: DueEntity)

    @Delete
    suspend fun deleteDue(due: DueEntity)

    @Query("UPDATE dues SET status = 'overdue' WHERE userId = :userId AND status = 'pending' AND dueDate < :currentDate")
    suspend fun markOverdueDues(userId: String, currentDate: String)

    @Query("UPDATE dues SET status = :newStatus, paidAt = :paidAt WHERE id = :id")
    suspend fun updateDueStatus(id: String, newStatus: String, paidAt: Long?)
}
