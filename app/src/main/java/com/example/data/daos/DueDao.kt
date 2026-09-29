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
    @Query("SELECT * FROM dues ORDER BY createdAt DESC")
    fun getAllDues(): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE status = :status ORDER BY createdAt DESC")
    fun getDuesByStatus(status: String): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE customerId = :customerId ORDER BY createdAt DESC")
    fun getDuesForCustomer(customerId: String): Flow<List<DueEntity>>

    @Query("SELECT * FROM dues WHERE id = :id LIMIT 1")
    suspend fun getDueById(id: String): DueEntity?

    @Query("SELECT * FROM dues WHERE transactionRef = :txnRef LIMIT 1")
    suspend fun getDueByTxnRef(txnRef: String): DueEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDue(due: DueEntity)

    @Update
    suspend fun updateDue(due: DueEntity)

    @Delete
    suspend fun deleteDue(due: DueEntity)

    @Query("UPDATE dues SET status = 'overdue' WHERE status = 'pending' AND dueDate < :currentDate")
    suspend fun markOverdueDues(currentDate: String)

    @Query("UPDATE dues SET status = :newStatus, paidAt = :paidAt WHERE id = :id")
    suspend fun updateDueStatus(id: String, newStatus: String, paidAt: Long?)
}
