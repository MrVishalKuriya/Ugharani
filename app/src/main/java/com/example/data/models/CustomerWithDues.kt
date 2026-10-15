package com.example.data.models

import androidx.room.Embedded
import androidx.room.Relation
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity

data class CustomerWithDues(
    @Embedded
    val customer: CustomerEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "customerId"
    )
    val dues: List<DueEntity>
) {
    val totalPendingPaise: Long
        get() = dues.filter { it.status == "pending" || it.status == "overdue" || it.status == "disputed" }
            .sumOf { it.amountPaise }

    val totalPendingRupees: Double
        get() = totalPendingPaise / 100.0

    val totalPaidPaise: Long
        get() = dues.filter { it.status == "paid" }
            .sumOf { it.amountPaise }

    val totalPaidRupees: Double
        get() = totalPaidPaise / 100.0
}
