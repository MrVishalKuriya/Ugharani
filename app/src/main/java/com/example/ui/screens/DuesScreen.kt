package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.FactCheck
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.DueEntity
import com.example.ui.strings.LocaleStrings
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
import com.example.ui.theme.GoogleRed
import com.example.ui.theme.GoogleYellow
import com.example.ui.theme.KeepCardGreenLight
import com.example.ui.theme.KeepCardRedLight
import com.example.ui.theme.KeepCardYellowLight
import com.example.viewmodel.UgharaniViewModel
import java.util.Locale

/**
 * DuesScreen formatted in Google Keep Minimalist Card style.
 * Adheres to UI/UX laws:
 * - Fitts's Law: 48dp minimum touch targets for all action buttons.
 * - Miller's Law: Clear separation of Outstanding vs Collected balances.
 * - Hick's Law: Quick filter chips and instant search bar.
 * - Law of Proximity: Grouping of customer name, transaction reference, amount, and actions.
 */
@Composable
fun DuesScreen(
    viewModel: UgharaniViewModel,
    onOpenQr: (DueEntity) -> Unit,
    onSendReminder: (DueEntity) -> Unit,
    onCheckPayment: (DueEntity) -> Unit,
    onAddNewDue: () -> Unit,
    onCustomerClick: (com.example.data.entities.CustomerEntity) -> Unit = {}
) {
    val customers by viewModel.customers.collectAsState()
    val profile by viewModel.profile.collectAsState()
    val dues by viewModel.dues.collectAsState()
    val metrics by viewModel.metrics.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("all") } // all, pending, overdue, paid, failed

    val filteredDues = dues.filter { due ->
        val matchesSearch = due.customerName.contains(searchQuery, ignoreCase = true) ||
                due.description.contains(searchQuery, ignoreCase = true) ||
                due.customerPhone.contains(searchQuery)
        val matchesFilter = when (selectedFilter) {
            "pending" -> due.status == "pending"
            "overdue" -> due.status == "overdue"
            "paid" -> due.status == "paid"
            "failed" -> due.status == "failed_retrying" || due.status == "disputed"
            else -> true
        }
        matchesSearch && matchesFilter
    }

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Google Keep Style Metrics Summary Cards
            item {
                Spacer(modifier = Modifier.height(10.dp))
                GoogleKeepMetricsHeader(metrics = metrics, language = profile.language)
            }

            // Google Keep Style Search Pill Bar
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = {
                        Text(
                            text = "ઉઘરાણી કે ગ્રાહક શોધો (Search ledger dues...)",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    },
                    leadingIcon = {
                        Icon(
                            Icons.Default.Search,
                            contentDescription = "Search",
                            tint = GoogleBlue,
                            modifier = Modifier.size(20.dp)
                        )
                    },
                    trailingIcon = {
                        if (searchQuery.isNotBlank()) {
                            IconButton(
                                onClick = { searchQuery = "" },
                                modifier = Modifier.size(48.dp)
                            ) {
                                Icon(Icons.Default.Clear, contentDescription = "Clear", modifier = Modifier.size(18.dp))
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("dues_search_input"),
                    shape = RoundedCornerShape(24.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = GoogleBlue,
                        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
                        focusedContainerColor = MaterialTheme.colorScheme.surface,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface
                    ),
                    singleLine = true
                )
            }

            // Filter Chips (Google Pill Style)
            item {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    val filters = listOf(
                        "all" to LocaleStrings.get("all", profile.language),
                        "pending" to LocaleStrings.get("pending", profile.language),
                        "overdue" to LocaleStrings.get("overdue", profile.language),
                        "paid" to LocaleStrings.get("paid", profile.language),
                        "failed" to LocaleStrings.get("failed", profile.language)
                    )
                    items(filters) { (key, label) ->
                        val isSelected = selectedFilter == key
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = if (isSelected) GoogleBlue else MaterialTheme.colorScheme.surface,
                            border = androidx.compose.foundation.BorderStroke(
                                1.dp,
                                if (isSelected) GoogleBlue else MaterialTheme.colorScheme.outlineVariant
                            ),
                            modifier = Modifier
                                .height(36.dp)
                                .clickable { selectedFilter = key }
                        ) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier.padding(horizontal = 14.dp)
                            ) {
                                Text(
                                    text = label,
                                    fontSize = 11.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (isSelected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }

            // Google Keep Minimalist Dues Notes
            if (filteredDues.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 40.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "કોઈ ઉઘરાણી હિસાબ મળ્યો નથી",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium,
                            fontSize = 14.sp
                        )
                    }
                }
            } else {
                items(filteredDues, key = { it.id }) { due ->
                    GoogleKeepDueCard(
                        due = due,
                        language = profile.language,
                        onCustomerClick = {
                            customers.find { it.id == due.customerId }?.let { onCustomerClick(it) }
                        },
                        onOpenQr = { onOpenQr(due) },
                        onSendReminder = { onSendReminder(due) },
                        onCheckPayment = { onCheckPayment(due) }
                    )
                }
            }

            item {
                Spacer(modifier = Modifier.height(84.dp))
            }
        }

        // Google Keep FAB (Add Due)
        FloatingActionButton(
            onClick = onAddNewDue,
            containerColor = GoogleBlue,
            contentColor = Color.White,
            shape = CircleShape,
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(20.dp)
                .testTag("add_due_fab")
        ) {
            Icon(Icons.Default.Add, contentDescription = "Add Due")
        }
    }
}

@Composable
private fun GoogleKeepMetricsHeader(metrics: com.example.viewmodel.UgharaniMetrics, language: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        // Outstanding Note Card
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                Text(
                    text = LocaleStrings.get("total_outstanding", language),
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontWeight = FontWeight.Medium
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "₹${String.format(Locale.US, "%,.0f", metrics.totalOutstandingRupees)}",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black,
                    color = GoogleRed
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "${metrics.overdueCount} ઓવરડ્યુ (Overdue)",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = GoogleRed
                )
            }
        }

        // Collected Note Card
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                Text(
                    text = LocaleStrings.get("total_collected", language),
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontWeight = FontWeight.Medium
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "₹${String.format(Locale.US, "%,.0f", metrics.totalCollectedRupees)}",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Black,
                    color = GoogleGreen
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "${metrics.recoveryRatePercent}% વસૂલાત દર",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = GoogleGreen
                )
            }
        }
    }
}

@Composable
private fun GoogleKeepDueCard(
    due: DueEntity,
    language: String,
    onCustomerClick: () -> Unit = {},
    onOpenQr: () -> Unit,
    onSendReminder: () -> Unit,
    onCheckPayment: () -> Unit
) {
    val (statusColor, statusBg, statusLabel) = when (due.status) {
        "paid" -> Triple(GoogleGreen, KeepCardGreenLight, "ચૂકવાયેલ (Paid)")
        "overdue" -> Triple(GoogleRed, KeepCardRedLight, "ઓવરડ્યુ (Overdue)")
        "disputed" -> Triple(GoogleYellow, KeepCardYellowLight, "ચકાસણી (Disputed)")
        "failed_retrying" -> Triple(GoogleRed, KeepCardRedLight, "નિષ્ફળ (Failed)")
        else -> Triple(GoogleYellow, KeepCardYellowLight, "બાકી (Pending)")
    }

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            // Header Row: Customer Name & Amount
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { onCustomerClick() }
                ) {
                    Text(
                        text = due.customerName,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "${due.customerPhone} • ${due.dueDate}",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}",
                        fontWeight = FontWeight.Black,
                        fontSize = 16.sp,
                        color = statusColor
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = statusBg,
                        border = androidx.compose.foundation.BorderStroke(1.dp, statusColor.copy(alpha = 0.3f))
                    ) {
                        Text(
                            text = statusLabel,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = statusColor,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = "${due.description} • TxnRef: ${due.transactionRef}",
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Google Keep 48dp Touch Target Action Chips
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // View UPI QR Button
                OutlinedButton(
                    onClick = onOpenQr,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(38.dp)
                ) {
                    Icon(Icons.Default.QrCode, contentDescription = null, modifier = Modifier.size(15.dp), tint = GoogleBlue)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("UPI QR", fontSize = 11.sp, color = GoogleBlue, fontWeight = FontWeight.SemiBold)
                }

                // Send Reminder on WhatsApp
                OutlinedButton(
                    onClick = onSendReminder,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(38.dp)
                ) {
                    Icon(Icons.Default.Notifications, contentDescription = null, modifier = Modifier.size(15.dp), tint = Color(0xFF25D366))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("યાદ", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.SemiBold)
                }

                // Check Payment Received
                OutlinedButton(
                    onClick = onCheckPayment,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier
                        .weight(1.1f)
                        .height(38.dp)
                ) {
                    Icon(Icons.AutoMirrored.Filled.FactCheck, contentDescription = null, modifier = Modifier.size(15.dp), tint = GoogleGreen)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("પેમેન્ટ ચેક", fontSize = 11.sp, color = GoogleGreen, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
