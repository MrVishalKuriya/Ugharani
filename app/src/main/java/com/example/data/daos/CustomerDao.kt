package com.example.data.daos

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.Update
import com.example.data.entities.CustomerEntity
import com.example.data.models.CustomerWithDues
import com.example.data.models.CustomerWithFullLedger
import kotlinx.coroutines.flow.Flow

@Dao
interface CustomerDao {
    @Query("SELECT * FROM customers WHERE userId = :userId ORDER BY createdAt DESC")
    fun getAllCustomers(userId: String): Flow<List<CustomerEntity>>

    @Transaction
    @Query("SELECT * FROM customers WHERE userId = :userId ORDER BY createdAt DESC")
    fun getCustomersWithDues(userId: String): Flow<List<CustomerWithDues>>

    @Transaction
    @Query("SELECT * FROM customers WHERE userId = :userId AND id = :id LIMIT 1")
    fun getCustomerWithFullLedger(userId: String, id: String): Flow<CustomerWithFullLedger?>

    @Query("SELECT * FROM customers WHERE userId = :userId AND id = :id LIMIT 1")
    suspend fun getCustomerById(userId: String, id: String): CustomerEntity?

    @Query("SELECT * FROM customers WHERE userId = :userId AND whatsappNumber = :phone LIMIT 1")
    suspend fun getCustomerByPhone(userId: String, phone: String): CustomerEntity?

    @Query("SELECT COUNT(*) FROM customers WHERE userId = :userId")
    fun getCustomerCount(userId: String): Flow<Int>

    @Query("SELECT * FROM customers WHERE userId = :userId AND (name LIKE '%' || :query || '%' OR whatsappNumber LIKE '%' || :query || '%') ORDER BY name ASC")
    fun searchCustomers(userId: String, query: String): Flow<List<CustomerEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: CustomerEntity)

    @Update
    suspend fun updateCustomer(customer: CustomerEntity)

    @Delete
    suspend fun deleteCustomer(customer: CustomerEntity)

    @Query("DELETE FROM customers WHERE userId = :userId")
    suspend fun deleteAllCustomersForUser(userId: String)
}
