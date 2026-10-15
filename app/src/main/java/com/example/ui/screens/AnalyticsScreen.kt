package com.example.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.automirrored.filled.TrendingUp
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.PaymentRecordEntity
import com.example.viewmodel.UgharaniViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class MonthTrend(val month: String, val collected: Double, val target: Double, val recoveryRate: Int)

@Composable
fun AnalyticsScreen(
    viewModel: UgharaniViewModel
) {
    val payments by viewModel.payments.collectAsState()
    val metrics by viewModel.metrics.collectAsState()

    // 6 Months Trend Data (April 2026 to September 2026)
    val trendData = listOf(
        MonthTrend("એપ્રિલ (Apr)", 125000.0, 160000.0, 78),
        MonthTrend("મે (May)", 148000.0, 175000.0, 84),
        MonthTrend("જૂન (Jun)", 192000.0, 220000.0, 87),
        MonthTrend("જુલાઈ (Jul)", 235000.0, 252000.0, 93),
        MonthTrend("ઓગસ્ટ (Aug)", 210000.0, 240000.0, 88),
        MonthTrend("સપ્ટે (Sep)", 185000.0 + metrics.totalCollectedRupees, 210000.0 + metrics.totalOutstandingRupees, metrics.recoveryRatePercent)
    )

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Recovery Chart Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = "છ માસિક વસૂલાત ટ્રેન્ડ (6-Month Trends)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "કુલ કલેક્શન vs બાકી રકમ & વસૂલાત ટકાવારી",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Icon(Icons.AutoMirrored.Filled.TrendingUp, contentDescription = null, tint = Color(0xFF10B981))
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Canvas Chart
                    TrendsCanvasChart(trendData = trendData)

                    Spacer(modifier = Modifier.height(12.dp))

                    // Legend
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Center
                    ) {
                        ChartLegendItem(Color(0xFF10B981), "જમા રકમ (Collected)")
                        Spacer(modifier = Modifier.width(16.dp))
                        ChartLegendItem(Color(0xFFCBD5E1), "કુલ બાકી (Total Dues)")
                        Spacer(modifier = Modifier.width(16.dp))
                        ChartLegendItem(Color(0xFFF59E0B), "રિકવરી દર %")
                    }
                }
            }
        }

        // Summary KPI Highlights
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                SummaryCard(
                    title = "સરેરાશ રિકવરી દર",
                    value = "86.4%",
                    color = Color(0xFF10B981),
                    modifier = Modifier.weight(1f)
                )
                SummaryCard(
                    title = "શ્રેષ્ઠ મહિનો (જુલાઈ)",
                    value = "93% વસૂલાત",
                    color = Color(0xFF2563EB),
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Payment History Ledger
        item {
            Text(
                text = "ચુકવણી ઇતિહાસ & UTR લેજર (Payment Records):",
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        items(payments) { payment ->
            PaymentLedgerItem(payment = payment)
        }

        item {
            Spacer(modifier = Modifier.height(60.dp))
        }
    }
}

@Composable
private fun TrendsCanvasChart(trendData: List<MonthTrend>) {
    val barOutlineColor = MaterialTheme.colorScheme.outlineVariant
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(160.dp)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val width = size.width
            val height = size.height
            val barWidth = width / (trendData.size * 2.2f)
            val maxAmount = 300000.0

            // Draw Bars
            trendData.forEachIndexed { index, item ->
                val groupX = index * (width / trendData.size) + (width / trendData.size) * 0.15f

                // Target Bar (Background grey)
                val targetHeight = (item.target / maxAmount).toFloat() * (height - 30f)
                drawRect(
                    color = barOutlineColor,
                    topLeft = Offset(groupX, height - 25f - targetHeight),
                    size = Size(barWidth, targetHeight)
                )

                // Collected Bar (Green)
                val collectedHeight = (item.collected / maxAmount).toFloat() * (height - 30f)
                drawRect(
                    color = Color(0xFF10B981),
                    topLeft = Offset(groupX, height - 25f - collectedHeight),
                    size = Size(barWidth, collectedHeight)
                )
            }

            // Draw Line for Recovery %
            val linePath = Path()
            val points = mutableListOf<Offset>()

            trendData.forEachIndexed { index, item ->
                val x = index * (width / trendData.size) + (width / trendData.size) * 0.35f
                val y = height - 30f - ((item.recoveryRate / 100f) * (height - 45f))
                points.add(Offset(x, y))
                if (index == 0) {
                    linePath.moveTo(x, y)
                } else {
                    linePath.lineTo(x, y)
                }
            }

            drawPath(
                path = linePath,
                color = Color(0xFFF59E0B),
                style = Stroke(width = 3.dp.toPx())
            )

            // Draw circle nodes
            points.forEach { point ->
                drawCircle(color = Color.White, radius = 5.dp.toPx(), center = point)
                drawCircle(color = Color(0xFFF59E0B), radius = 3.dp.toPx(), center = point)
            }
        }
    }
}

@Composable
private fun ChartLegendItem(color: Color, label: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .background(color, RoundedCornerShape(2.dp))
        )
        Spacer(modifier = Modifier.width(4.dp))
        Text(text = label, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun SummaryCard(title: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(text = title, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(modifier = Modifier.height(4.dp))
            Text(text = value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = color)
        }
    }
}

@Composable
private fun PaymentLedgerItem(payment: PaymentRecordEntity) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surface,
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = payment.customerName,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = "UTR: ${payment.utrNumber ?: "N/A"} • ${SimpleDateFormat("dd MMM yyyy", Locale.getDefault()).format(Date(payment.createdAt))}",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = "+ ₹${String.format(Locale.US, "%,.2f", payment.amountInRupees)}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = Color(0xFF10B981)
                )
                Text(
                    text = payment.verificationStatus,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Medium,
                    color = if (payment.verificationStatus.contains("VERIFIED")) Color(0xFF10B981) else Color(0xFFD97706)
                )
            }
        }
    }
}
