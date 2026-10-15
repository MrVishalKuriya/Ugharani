package com.example.ui.components

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Error
import androidx.compose.material.icons.filled.HourglassTop
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.data.entities.DueEntity
import com.example.data.entities.ProfileEntity
import com.example.ui.strings.LocaleStrings
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import com.example.upi.UpiManager
import java.net.URLEncoder
import java.util.Locale

@Composable
fun PaymentCheckDialog(
    due: DueEntity,
    profile: ProfileEntity,
    language: String,
    onDismiss: () -> Unit,
    onConfirm: (status: PaymentVerificationStatus, utr: String, failedReason: FailedReason?, notes: String) -> Unit
) {
    val context = LocalContext.current
    var selectedStatus by remember {
        mutableStateOf(
            when (due.status) {
                "disputed" -> PaymentVerificationStatus.CLAIMED_UNCONFIRMED
                "failed_retrying" -> PaymentVerificationStatus.FAILED_BOUNCED
                "paid" -> PaymentVerificationStatus.VERIFIED_RECEIVED
                else -> PaymentVerificationStatus.VERIFIED_RECEIVED
            }
        )
    }
    var utrInput by remember { mutableStateOf("") }
    var selectedFailedReason by remember { mutableStateOf(FailedReason.BANK_SERVER_DOWN) }
    var notesInput by remember { mutableStateOf("") }

    val isUtrValid = utrInput.isBlank() || (utrInput.length == 12 && utrInput.all { it.isDigit() })

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            elevation = CardDefaults.cardElevation(defaultElevation = 8.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState())
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "ચુકવણી ચકાસણી (Check Payment)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${due.customerName} • ₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontWeight = FontWeight.Medium
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Verification Status Selector Cards
                Text(
                    text = "ચુકવણીની વાસ્તવિક સ્થિતિ પસંદ કરો (Select Real Status):",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Spacer(modifier = Modifier.height(8.dp))

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Option 1: Verified Received
                    StatusOptionCard(
                        title = "ખાતામાં જમા થયેલ (Verified Credited)",
                        subtitle = "બેંક ખાતામાં રકમ જમા થઈ ગઈ છે.",
                        icon = Icons.Default.CheckCircle,
                        iconColor = Color(0xFF10B981),
                        isSelected = selectedStatus == PaymentVerificationStatus.VERIFIED_RECEIVED,
                        onClick = { selectedStatus = PaymentVerificationStatus.VERIFIED_RECEIVED }
                    )

                    // Option 2: Pending Settlement
                    StatusOptionCard(
                        title = "બેંક ક્લિયરિંગ ચાલુ (Pending Settlement T+1)",
                        subtitle = "ગ્રાહકના ખાતામાંથી કપાણી, બેંક સેટલમેન્ટ બાકી છે.",
                        icon = Icons.Default.HourglassTop,
                        iconColor = Color(0xFFF59E0B),
                        isSelected = selectedStatus == PaymentVerificationStatus.PENDING_SETTLEMENT,
                        onClick = { selectedStatus = PaymentVerificationStatus.PENDING_SETTLEMENT }
                    )

                    // Option 3: Customer Claimed (Missing Confirmation)
                    StatusOptionCard(
                        title = "ગ્રાહકે કરેલ દાવો (Missing Bank Credit)",
                        subtitle = "ગ્રાહક કહે છે પૈસા કપાઈ ગયા, પણ સ્ટેટમેન્ટમાં મળ્યા નથી.",
                        icon = Icons.Default.Warning,
                        iconColor = Color(0xFFD97706),
                        isSelected = selectedStatus == PaymentVerificationStatus.CLAIMED_UNCONFIRMED,
                        onClick = { selectedStatus = PaymentVerificationStatus.CLAIMED_UNCONFIRMED }
                    )

                    // Option 4: Failed / Bounced
                    StatusOptionCard(
                        title = "ટ્રાન્ઝેક્શન નિષ્ફળ (Failed / Bounced)",
                        subtitle = "NPCI ગેટવે અથવા બેંક સર્વર દ્વારા નકારાયેલ.",
                        icon = Icons.Default.Error,
                        iconColor = Color(0xFFEF4444),
                        isSelected = selectedStatus == PaymentVerificationStatus.FAILED_BOUNCED,
                        onClick = { selectedStatus = PaymentVerificationStatus.FAILED_BOUNCED }
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // 12-Digit UTR Input
                OutlinedTextField(
                    value = utrInput,
                    onValueChange = { if (it.length <= 12) utrInput = it.filter { ch -> ch.isDigit() } },
                    label = { Text("12-અંકનો બેંક UTR / RRN નંબર") },
                    placeholder = { Text("उदा. 426819283741") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    isError = !isUtrValid,
                    supportingText = {
                        if (!isUtrValid) {
                            Text("UTR નંબર બરાબર 12 અંકનો હોવો જોઈએ", color = Color(0xFFEF4444))
                        } else {
                            Text("ગ્રાહકના Google Pay / PhonePe સ્લિપ પરથી 12 અંકનો નંબર", color = Color(0xFF64748B))
                        }
                    }
                )

                // If Failed Bounced is selected, show failed reason dropdown
                if (selectedStatus == PaymentVerificationStatus.FAILED_BOUNCED) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "નિષ્ફળતાનું કારણ (NPCI Failure Reason):",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(6.dp))

                    FailedReason.values().take(4).forEach { reason ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { selectedFailedReason = reason }
                                .padding(vertical = 4.dp)
                        ) {
                            androidx.compose.material3.RadioButton(
                                selected = selectedFailedReason == reason,
                                onClick = { selectedFailedReason = reason }
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Column {
                                Text(
                                    text = reason.labelGu,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "${reason.code} - ${reason.labelEn}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Notes / Resolution remark
                OutlinedTextField(
                    value = notesInput,
                    onValueChange = { notesInput = it },
                    label = { Text("નોંધ / રિમાર્ક (Optional)") },
                    placeholder = { Text("દા.ત. HDFC સ્ટેટમેન્ટમાં ચેક કર્યું") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Notify Customer on WhatsApp Button
                OutlinedButton(
                    onClick = {
                        val message = UpiManager.generateUtrCheckMessage(
                            customerName = due.customerName,
                            businessName = profile.businessName,
                            amount = due.amountInRupees,
                            utrNumber = utrInput.ifBlank { "N/A" },
                            status = selectedStatus,
                            language = language
                        )
                        val cleanPhone = due.customerPhone.replace("+", "").replace(" ", "").trim()
                        val url = "https://api.whatsapp.com/send?phone=$cleanPhone&text=${URLEncoder.encode(message, "UTF-8")}"
                        try {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                            context.startActivity(intent)
                        } catch (e: Exception) {
                            Toast.makeText(context, "Cannot open WhatsApp", Toast.LENGTH_SHORT).show()
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null, tint = Color(0xFF25D366), modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("ગ્રાહકને વોટ્સએપ પર સ્થિતિ મોકલો", color = Color(0xFF1E293B), fontSize = 13.sp)
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Save button
                Button(
                    onClick = {
                        onConfirm(
                            selectedStatus,
                            utrInput.trim(),
                            if (selectedStatus == PaymentVerificationStatus.FAILED_BOUNCED) selectedFailedReason else null,
                            notesInput.trim()
                        )
                        onDismiss()
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E3A8A))
                ) {
                    Text(
                        text = "સ્થિતિ સાચવો (Update Ledger)",
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp
                    )
                }
            }
        }
    }
}

@Composable
private fun StatusOptionCard(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconColor: Color,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = if (isSelected) iconColor.copy(alpha = 0.12f) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
        border = androidx.compose.foundation.BorderStroke(
            if (isSelected) 1.5.dp else 1.dp,
            if (isSelected) iconColor else MaterialTheme.colorScheme.outlineVariant
        ),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .background(iconColor.copy(alpha = 0.15f), RoundedCornerShape(8.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = iconColor, modifier = Modifier.size(20.dp))
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = subtitle,
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
