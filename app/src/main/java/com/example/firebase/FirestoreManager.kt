package com.example.firebase

import android.content.Context
import android.util.Log
import com.example.R
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.tasks.await

class FirestoreManager(private val context: Context) {

    private val firestore: FirebaseFirestore by lazy {
        try {
            val dbId = context.getString(R.string.firestore_database_id).trim()
            if (dbId.isNotBlank() && dbId != "(default)") {
                try {
                    FirebaseFirestore.getInstance(dbId)
                } catch (e: Exception) {
                    Log.w("FirestoreManager", "Failed named firestore db, using default: ${e.message}")
                    FirebaseFirestore.getInstance()
                }
            } else {
                FirebaseFirestore.getInstance()
            }
        } catch (e: Exception) {
            FirebaseFirestore.getInstance()
        }
    }

    private val auth: FirebaseAuth get() = FirebaseAuth.getInstance()

    val currentUserId: String?
        get() = auth.currentUser?.uid

    suspend fun saveUserProfile(userId: String, profile: ProfileEntity) {
        try {
            val data = hashMapOf(
                "id" to profile.id,
                "businessName" to profile.businessName,
                "ownerName" to profile.ownerName,
                "phone" to profile.phone,
                "upiId" to profile.upiId,
                "language" to profile.language,
                "themeMode" to profile.themeMode,
                "updatedAt" to System.currentTimeMillis()
            )
            firestore.collection("users").document(userId)
                .set(data, SetOptions.merge())
                .await()
            Log.d("FirestoreManager", "Profile saved for $userId")
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to save profile to Firestore: ${e.message}")
        }
    }

    suspend fun saveCustomer(userId: String, customer: CustomerEntity) {
        try {
            val data = hashMapOf(
                "id" to customer.id,
                "userId" to customer.userId,
                "name" to customer.name,
                "whatsappNumber" to customer.whatsappNumber,
                "notes" to customer.notes,
                "optedOut" to customer.optedOut,
                "createdAt" to customer.createdAt,
                "updatedAt" to System.currentTimeMillis()
            )
            firestore.collection("users").document(userId)
                .collection("customers").document(customer.id)
                .set(data, SetOptions.merge())
                .await()
            Log.d("FirestoreManager", "Customer saved to Firestore: ${customer.id}")
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to save customer to Firestore: ${e.message}")
        }
    }

    suspend fun deleteCustomer(userId: String, customerId: String) {
        try {
            firestore.collection("users").document(userId)
                .collection("customers").document(customerId)
                .delete()
                .await()
            Log.d("FirestoreManager", "Customer deleted from Firestore: $customerId")
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to delete customer from Firestore: ${e.message}")
        }
    }

    suspend fun saveDue(userId: String, due: DueEntity) {
        try {
            val data = hashMapOf(
                "id" to due.id,
                "userId" to due.userId,
                "customerId" to due.customerId,
                "customerName" to due.customerName,
                "customerPhone" to due.customerPhone,
                "amountPaise" to due.amountPaise,
                "amountInRupees" to due.amountInRupees,
                "dueDate" to due.dueDate,
                "description" to due.description,
                "status" to due.status,
                "transactionRef" to due.transactionRef,
                "paidAt" to (due.paidAt ?: 0L),
                "createdAt" to due.createdAt,
                "updatedAt" to System.currentTimeMillis()
            )
            firestore.collection("users").document(userId)
                .collection("dues").document(due.id)
                .set(data, SetOptions.merge())
                .await()
            Log.d("FirestoreManager", "Due saved to Firestore: ${due.id}")
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to save due to Firestore: ${e.message}")
        }
    }

    suspend fun deleteDue(userId: String, dueId: String) {
        try {
            firestore.collection("users").document(userId)
                .collection("dues").document(dueId)
                .delete()
                .await()
            Log.d("FirestoreManager", "Due deleted from Firestore: $dueId")
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to delete due from Firestore: ${e.message}")
        }
    }

    suspend fun savePayment(userId: String, payment: PaymentRecordEntity) {
        try {
            val data = hashMapOf(
                "id" to payment.id,
                "userId" to payment.userId,
                "dueId" to (payment.dueId ?: ""),
                "customerId" to payment.customerId,
                "customerName" to payment.customerName,
                "amountPaise" to payment.amountPaise,
                "amountInRupees" to payment.amountInRupees,
                "method" to payment.method,
                "utrNumber" to (payment.utrNumber ?: ""),
                "verificationStatus" to payment.verificationStatus,
                "status" to payment.verificationStatus,
                "notes" to payment.notes,
                "createdAt" to payment.createdAt
            )
            firestore.collection("users").document(userId)
                .collection("payments").document(payment.id)
                .set(data, SetOptions.merge())
                .await()
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Failed to save payment to Firestore: ${e.message}")
        }
    }

    suspend fun pullDataFromFirestore(
        userId: String,
        onCustomer: suspend (CustomerEntity) -> Unit,
        onDue: suspend (DueEntity) -> Unit,
        onPayment: suspend (PaymentRecordEntity) -> Unit
    ) {
        try {
            val userDoc = firestore.collection("users").document(userId)

            val customersSnapshot = userDoc.collection("customers").get().await()
            for (doc in customersSnapshot.documents) {
                val id = doc.getString("id") ?: doc.id
                val name = doc.getString("name") ?: continue
                val phone = doc.getString("whatsappNumber") ?: ""
                val notes = doc.getString("notes") ?: ""
                val optedOut = doc.getBoolean("optedOut") ?: false
                val createdAt = doc.getLong("createdAt") ?: System.currentTimeMillis()
                onCustomer(
                    CustomerEntity(
                        id = id,
                        userId = userId,
                        name = name,
                        whatsappNumber = phone,
                        notes = notes,
                        optedOut = optedOut,
                        createdAt = createdAt
                    )
                )
            }

            val txSnapshot = userDoc.collection("dues").get().await()
            for (doc in txSnapshot.documents) {
                val id = doc.getString("id") ?: doc.id
                val custId = doc.getString("customerId") ?: ""
                val custName = doc.getString("customerName") ?: ""
                val custPhone = doc.getString("customerPhone") ?: ""
                val amountPaise = doc.getLong("amountPaise") ?: 0L
                val dueDate = doc.getString("dueDate") ?: ""
                val description = doc.getString("description") ?: ""
                val status = doc.getString("status") ?: "pending"
                val txnRef = doc.getString("transactionRef") ?: ("REF" + id.take(8))
                val paidAt = doc.getLong("paidAt")?.takeIf { it > 0 }
                val createdAt = doc.getLong("createdAt") ?: System.currentTimeMillis()
                onDue(
                    DueEntity(
                        id = id,
                        userId = userId,
                        customerId = custId,
                        customerName = custName,
                        customerPhone = custPhone,
                        amountPaise = amountPaise,
                        dueDate = dueDate,
                        description = description,
                        status = status,
                        transactionRef = txnRef,
                        paidAt = paidAt,
                        createdAt = createdAt
                    )
                )
            }

            val paySnapshot = userDoc.collection("payments").get().await()
            for (doc in paySnapshot.documents) {
                val id = doc.getString("id") ?: doc.id
                val dueId = doc.getString("dueId")?.ifEmpty { null }
                val custId = doc.getString("customerId") ?: ""
                val custName = doc.getString("customerName") ?: ""
                val amountPaise = doc.getLong("amountPaise") ?: 0L
                val method = doc.getString("method") ?: "UPI_QR"
                val utr = doc.getString("utrNumber")?.ifEmpty { null }
                val status = doc.getString("verificationStatus") ?: "VERIFIED_RECEIVED"
                val notes = doc.getString("notes") ?: ""
                val createdAt = doc.getLong("createdAt") ?: System.currentTimeMillis()
                onPayment(
                    PaymentRecordEntity(
                        id = id,
                        userId = userId,
                        dueId = dueId,
                        customerId = custId,
                        customerName = custName,
                        amountPaise = amountPaise,
                        method = method,
                        utrNumber = utr,
                        verificationStatus = status,
                        notes = notes,
                        createdAt = createdAt
                    )
                )
            }
        } catch (e: Exception) {
            Log.w("FirestoreManager", "Error pulling data from Firestore: ${e.message}")
        }
    }
}
