package com.example.ui.screens

import androidx.compose.foundation.background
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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.automirrored.filled.FactCheck
import androidx.compose.material.icons.filled.HourglassBottom
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.DueEntity
import com.example.ui.strings.LocaleStrings
import com.example.viewmodel.UgharaniViewModel
import java.util.Locale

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
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Metrics KPI Grid
            item {
                Spacer(modifier = Modifier.height(12.dp))
                MetricsHeader(metrics = metrics, language = profile.language)
            }

            // Search Bar
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("ગ્રાહકનું નામ અથવા મોબાઈલ શોધો...") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = Color(0xFF64748B)) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )
            }

            // Filter Chips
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
                        FilterChip(
                            label = label,
                            isSelected = selectedFilter == key,
                            onClick = { selectedFilter = key }
                        )
                    }
                }
            }

            // Dues List Items
            if (filteredDues.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(40.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "કોઈ ઉઘરાણી મળી નથી",
                            color = Color(0xFF94A3B8),
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            } else {
                items(filteredDues) { due ->
                    DueItemCard(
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
                Spacer(modifier = Modifier.height(80.dp))
            }
        }

        // Floating Action Button to Add Due
        FloatingActionButton(
            onClick = onAddNewDue,
            containerColor = Color(0xFF1E3A8A),
            contentColor = Color.White,
            shape = CircleShape,
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(20.dp)
        ) {
            Icon(Icons.Default.Add, contentDescription = "Add Due")
        }
    }
}

@Composable
private fun MetricsHeader(metrics: com.example.viewmodel.UgharaniMetrics, language: String) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // Outstanding Card
            MetricCard(
                title = LocaleStrings.get("total_outstanding", language),
                value = "₹${String.format(Locale.US, "%,.0f", metrics.totalOutstandingRupees)}",
                subtitle = "${metrics.overdueCount} ઓવરડ્યુ",
                accentColor = Color(0xFFEF4444),
                modifier = Modifier.weight(1f)
            )

            // Collected Card
            MetricCard(
                title = LocaleStrings.get("total_collected", language),
                value = "₹${String.format(Locale.US, "%,.0f", metrics.totalCollectedRupees)}",
                subtitle = "${metrics.recoveryRatePercent}% રિકવરી દર",
                accentColor = Color(0xFF10B981),
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun MetricCard(
    title: String,
    value: String,
    subtitle: String,
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(text = title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Medium)
            Spacer(modifier = Modifier.height(4.dp))
            Text(text = value, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = MaterialTheme.colorScheme.onSurface)
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = subtitle, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = accentColor)
        }
    }
}

@Composable
private fun FilterChip(
    label: String,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(20.dp),
        color = if (isSelected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
        border = androidx.compose.foundation.BorderStroke(
            1.dp,
            if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
        ),
        modifier = Modifier.clickable { onClick() }
    ) {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
            color = if (isSelected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
        )
    }
}

@Composable
private fun DueItemCard(
    due: DueEntity,
    language: String,
    onCustomerClick: () -> Unit = {},
    onOpenQr: () -> Unit,
    onSendReminder: () -> Unit,
    onCheckPayment: () -> Unit
) {
    val (statusColor, statusLabel) = when (due.status) {
        "paid" -> Color(0xFF10B981) to "ચૂકવાયેલ (Paid)"
        "overdue" -> Color(0xFFEF4444) to "મુદત વીતી ગઈ (Overdue)"
        "disputed" -> Color(0xFFD97706) to "ચકાસણી બાકી (Disputed)"
        "failed_retrying" -> Color(0xFFDC2626) to "નિષ્ફળ વ્યવહાર (Failed)"
        else -> Color(0xFFF59E0B) to "બાકી (Pending)"
    }

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            // Header Row: Customer Name & Amount
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(
                    modifier = Modifier.clickable { onCustomerClick() }
                ) {
                    Text(
                        text = due.customerName,
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(
                        text = "${due.customerPhone} • તારીખ: ${due.dueDate} (ખાતું જુઓ)",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = statusColor.copy(alpha = 0.15f)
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

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "${due.description} • TxnRef: ${due.transactionRef}",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Action Buttons Row: View QR, Reminder, Check Payment
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // View UPI QR Button
                OutlinedButton(
                    onClick = onOpenQr,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.QrCode, contentDescription = null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("UPI QR", fontSize = 11.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.SemiBold)
                }

                // Send Reminder on WhatsApp
                OutlinedButton(
                    onClick = onSendReminder,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Default.Notifications, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFF25D366))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("યાદ અપાવો", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.SemiBold)
                }

                // Check Payment Received
                OutlinedButton(
                    onClick = onCheckPayment,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.weight(1.1f)
                ) {
                    Icon(Icons.AutoMirrored.Filled.FactCheck, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFF10B981))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("પેમેન્ટ ચેક", fontSize = 11.sp, color = Color(0xFF10B981), fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
