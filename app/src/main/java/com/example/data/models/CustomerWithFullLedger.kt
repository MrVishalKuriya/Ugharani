package com.example.data.models

import androidx.room.Embedded
import androidx.room.Relation
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity

data class CustomerWithFullLedger(
    @Embedded
    val customer: CustomerEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "customerId"
    )
    val dues: List<DueEntity>,
    @Relation(
        parentColumn = "id",
        entityColumn = "customerId"
    )
    val payments: List<PaymentRecordEntity>
) {
    val totalGivePaise: Long
        get() = dues.filter { it.transactionType == "GIVE" }.sumOf { it.amountPaise }

    val totalGiveRupees: Double
        get() = totalGivePaise / 100.0

    val totalGetPaise: Long
        get() = dues.filter { it.transactionType == "GET" }.sumOf { it.amountPaise }

    val totalGetRupees: Double
        get() = totalGetPaise / 100.0

    val netBalancePaise: Long
        get() = dues.filter { it.transactionType == "GIVE" && it.status != "paid" }.sumOf { it.amountPaise }

    val netBalanceRupees: Double
        get() = netBalancePaise / 100.0

    val totalPendingPaise: Long
        get() = dues.filter { it.status == "pending" || it.status == "overdue" || it.status == "disputed" }
            .sumOf { it.amountPaise }

    val totalPendingRupees: Double
        get() = totalPendingPaise / 100.0

    val totalSettledPaise: Long
        get() = payments.filter { it.verificationStatus == "VERIFIED_RECEIVED" }
            .sumOf { it.amountPaise }

    val totalSettledRupees: Double
        get() = totalSettledPaise / 100.0
}
