package com.example.ui.screens

import android.content.Context
import android.content.Intent
import android.widget.Toast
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.automirrored.filled.ReceiptLong
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.viewmodel.UgharaniViewModel
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

@Composable
fun BillingReportScreen(
    viewModel: UgharaniViewModel,
    onCustomerClick: (CustomerEntity) -> Unit
) {
    val context = LocalContext.current
    val customers by viewModel.customers.collectAsState()
    val dues by viewModel.dues.collectAsState()
    val payments by viewModel.payments.collectAsState()
    val profile by viewModel.profile.collectAsState()

    // Filter mode: 0 = Monthly, 1 = Yearly, 2 = All Time
    var selectedReportMode by remember { mutableIntStateOf(0) }

    val cal = remember { Calendar.getInstance() }
    var selectedYear by remember { mutableIntStateOf(cal.get(Calendar.YEAR)) }
    var selectedMonth by remember { mutableIntStateOf(cal.get(Calendar.MONTH)) } // 0-indexed

    val monthNamesGu = listOf(
        "જાન્યુઆરી (Jan)", "ફેબ્રુઆરી (Feb)", "માર્ચ (Mar)", "એપ્રિલ (Apr)",
        "મે (May)", "જૂન (Jun)", "જુલાઈ (Jul)", "ઓગસ્ટ (Aug)",
        "સપ્ટેમ્બર (Sep)", "ઓક્ટોબર (Oct)", "નવેમ્બર (Nov)", "ડિસેમ્બર (Dec)"
    )

    // Filter transactions based on selection
    val filteredDues = dues.filter { due ->
        when (selectedReportMode) {
            0 -> {
                // Monthly
                val dueMonth = try {
                    val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    val d = sdf.parse(due.dueDate)
                    val c = Calendar.getInstance().apply { time = d ?: Date() }
                    c.get(Calendar.YEAR) == selectedYear && c.get(Calendar.MONTH) == selectedMonth
                } catch (e: Exception) {
                    true
                }
                dueMonth
            }
            1 -> {
                // Yearly
                val dueYear = try {
                    val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    val d = sdf.parse(due.dueDate)
                    val c = Calendar.getInstance().apply { time = d ?: Date() }
                    c.get(Calendar.YEAR) == selectedYear
                } catch (e: Exception) {
                    true
                }
                dueYear
            }
            else -> true
        }
    }

    val totalGivenRupees = filteredDues.sumOf { it.amountInRupees }
    val totalPaidRupees = filteredDues.filter { it.status == "paid" }.sumOf { it.amountInRupees }
    val totalOutstandingRupees = filteredDues.filter { it.status != "paid" }.sumOf { it.amountInRupees }
    val recoveryRate = if (totalGivenRupees > 0) ((totalPaidRupees / totalGivenRupees) * 100).toInt() else 0

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Mode Selector: Monthly / Yearly / All Time
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "બિલિંગ & ખાતાવહી પત્રક (Khata Book Report)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Icon(Icons.AutoMirrored.Filled.ReceiptLong, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        ReportModeTab(
                            title = "માસિક (Monthly)",
                            isSelected = selectedReportMode == 0,
                            modifier = Modifier.weight(1f)
                        ) { selectedReportMode = 0 }

                        ReportModeTab(
                            title = "વાર્ષિક (Yearly)",
                            isSelected = selectedReportMode == 1,
                            modifier = Modifier.weight(1f)
                        ) { selectedReportMode = 1 }

                        ReportModeTab(
                            title = "કુલ (All Time)",
                            isSelected = selectedReportMode == 2,
                            modifier = Modifier.weight(1f)
                        ) { selectedReportMode = 2 }
                    }

                    // Month/Year navigation bar
                    if (selectedReportMode == 0) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            IconButton(onClick = {
                                if (selectedMonth > 0) {
                                    selectedMonth -= 1
                                } else {
                                    selectedMonth = 11
                                    selectedYear -= 1
                                }
                            }) {
                                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Previous Month")
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.CalendarMonth, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "${monthNamesGu[selectedMonth]} $selectedYear",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }

                            IconButton(onClick = {
                                if (selectedMonth < 11) {
                                    selectedMonth += 1
                                } else {
                                    selectedMonth = 0
                                    selectedYear += 1
                                }
                            }) {
                                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "Next Month")
                            }
                        }
                    } else if (selectedReportMode == 1) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            IconButton(onClick = { selectedYear -= 1 }) {
                                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Previous Year")
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.DateRange, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "વર્ષ $selectedYear",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }

                            IconButton(onClick = { selectedYear += 1 }) {
                                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "Next Year")
                            }
                        }
                    }
                }
            }
        }

        // Summary Metric Cards (Total Given, Total Collected, Net Outstanding)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                BillingMetricCard(
                    title = "કુલ ઉધાર આપ્યા",
                    value = "₹${String.format(Locale.US, "%,.0f", totalGivenRupees)}",
                    accentColor = Color(0xFFDC2626),
                    modifier = Modifier.weight(1f)
                )

                BillingMetricCard(
                    title = "કુલ જમા મળ્યા",
                    value = "₹${String.format(Locale.US, "%,.0f", totalPaidRupees)}",
                    accentColor = Color(0xFF16A34A),
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                BillingMetricCard(
                    title = "બાકી રકમ",
                    value = "₹${String.format(Locale.US, "%,.0f", totalOutstandingRupees)}",
                    accentColor = Color(0xFFF59E0B),
                    modifier = Modifier.weight(1f)
                )

                BillingMetricCard(
                    title = "રિકવરી દર",
                    value = "$recoveryRate%",
                    accentColor = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Share Full Billing Statement Button
        item {
            Button(
                onClick = {
                    val periodTitle = when (selectedReportMode) {
                        0 -> "${monthNamesGu[selectedMonth]} $selectedYear"
                        1 -> "વર્ષ $selectedYear"
                        else -> "બધો સમય"
                    }
                    shareBillingStatement(context, profile.businessName, periodTitle, filteredDues, totalGivenRupees, totalPaidRupees, totalOutstandingRupees)
                },
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Default.Share, contentDescription = null)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "સંપૂર્ણ બિલિંગ પત્રક શેર કરો (Share Statement)",
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp
                )
            }
        }

        // Customer-wise Breakdown
        item {
            Text(
                text = "ગ્રાહકવાર હિસાબ (Customer Breakdown):",
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.onSurface
            )
        }

        if (customers.isEmpty()) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(30.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(text = "કોઈ ગ્રાહક મળ્યા નથી", color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        } else {
            items(customers) { customer ->
                val custDues = filteredDues.filter { it.customerId == customer.id }
                val custGiven = custDues.sumOf { it.amountInRupees }
                val custPaid = custDues.filter { it.status == "paid" }.sumOf { it.amountInRupees }
                val custPending = custDues.filter { it.status != "paid" }.sumOf { it.amountInRupees }

                CustomerBillingSummaryCard(
                    customer = customer,
                    given = custGiven,
                    paid = custPaid,
                    pending = custPending,
                    entryCount = custDues.size,
                    onClick = { onCustomerClick(customer) }
                )
            }
        }

        item {
            Spacer(modifier = Modifier.height(60.dp))
        }
    }
}

@Composable
private fun ReportModeTab(
    title: String,
    isSelected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
        border = androidx.compose.foundation.BorderStroke(
            1.dp,
            if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
        ),
        modifier = modifier.clickable { onClick() }
    ) {
        Box(
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = title,
                fontSize = 11.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                color = if (isSelected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface
            )
        }
    }
}

@Composable
private fun BillingMetricCard(
    title: String,
    value: String,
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
        Column(modifier = Modifier.padding(14.dp)) {
            Text(text = title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Medium)
            Spacer(modifier = Modifier.height(4.dp))
            Text(text = value, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = accentColor)
        }
    }
}

@Composable
private fun CustomerBillingSummaryCard(
    customer: CustomerEntity,
    given: Double,
    paid: Double,
    pending: Double,
    entryCount: Int,
    onClick: () -> Unit
) {
    Card(
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = customer.name,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = "${customer.whatsappNumber} • $entryCount એન્ટ્રીઓ",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(4.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "ઉધાર: ₹${String.format(Locale.US, "%,.0f", given)}",
                        fontSize = 11.sp,
                        color = Color(0xFFDC2626)
                    )
                    Text(
                        text = "જમા: ₹${String.format(Locale.US, "%,.0f", paid)}",
                        fontSize = 11.sp,
                        color = Color(0xFF16A34A)
                    )
                }
            }

            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = "₹${String.format(Locale.US, "%,.2f", pending)}",
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 15.sp,
                    color = if (pending > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
                )
                Text(
                    text = if (pending > 0) "લેવાના બાકી" else "ચોખ્ખો",
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (pending > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
                )
            }
        }
    }
}

private fun shareBillingStatement(
    context: Context,
    businessName: String,
    period: String,
    dues: List<DueEntity>,
    totalGiven: Double,
    totalPaid: Double,
    totalPending: Double
) {
    val sb = StringBuilder()
    sb.append("📊 *$businessName - ખાતાવહી બિલિંગ પત્રક*\n")
    sb.append("સમયગાળો: $period\n")
    sb.append("------------------------------------\n")
    sb.append("🔴 કુલ ઉધાર આપ્યા: ₹$totalGiven\n")
    sb.append("🟢 કુલ જમા મળ્યા: ₹$totalPaid\n")
    sb.append("💰 *ચોખ્ખી બાકી રકમ: ₹$totalPending*\n")
    sb.append("------------------------------------\n")
    sb.append("વિગતવાર વ્યવહાર:\n")
    dues.forEachIndexed { index, due ->
        val st = if (due.status == "paid") "✅" else "⏳"
        sb.append("${index + 1}. ${due.customerName}: ₹${due.amountInRupees} ($st)\n")
    }
    sb.append("------------------------------------\n")
    sb.append("ઉઘરાણી ડિજિટલ ખાતાવહી દ્વારા જનરેટ કરેલ.")

    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, "$businessName - બિલિંગ રિપોર્ટ")
        putExtra(Intent.EXTRA_TEXT, sb.toString())
    }
    try {
        context.startActivity(Intent.createChooser(intent, "બિલિંગ રિપોર્ટ શેર કરો"))
    } catch (e: Exception) {
        Toast.makeText(context, "Cannot share statement", Toast.LENGTH_SHORT).show()
    }
}
