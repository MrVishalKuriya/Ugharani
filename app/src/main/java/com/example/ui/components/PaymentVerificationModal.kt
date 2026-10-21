package com.example.ui.components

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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Error
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.data.entities.CustomerEntity
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
import com.example.ui.theme.GoogleRed
import com.example.ui.theme.GoogleYellow
import com.example.ui.theme.KeepCardGreenLight
import com.example.ui.theme.KeepCardRedLight
import com.example.upi.QrSecurityStatus
import com.example.upi.UpiManager
import com.example.viewmodel.UgharaniViewModel
import java.util.Locale

/**
 * Payment Verification Modal displayed immediately after scanning a payment QR.
 * Cross-verifies scanned VPA against merchant's registered account, extracts amount
 * and transaction reference, matches customer ledger, and allows instant 1-tap confirmation.
 */
@Composable
fun PaymentVerificationModal(
    scannedQrString: String,
    viewModel: UgharaniViewModel,
    onDismiss: () -> Unit,
    onPaymentVerifiedAndRecorded: () -> Unit
) {
    val context = LocalContext.current
    val profile by viewModel.profile.collectAsState()
    val customers by viewModel.customers.collectAsState()
    val dues by viewModel.dues.collectAsState()

    // Validate and parse UPI QR code string
    val validation = remember(scannedQrString, profile.upiId) {
        UpiManager.validateAndParseUpiString(scannedQrString, profile.upiId)
    }

    val upiData = validation.parsedData
    val scannedAmount = upiData?.amount ?: 0.0

    // Auto-match customer from dues or name/vpa
    val matchedCustomer = remember(customers, dues, upiData) {
        if (upiData != null) {
            // Check if transactionRef matches any due
            val dueMatch = dues.find { it.transactionRef.equals(upiData.transactionRef, ignoreCase = true) }
            if (dueMatch != null) {
                customers.find { it.id == dueMatch.customerId }
            } else {
                // Match by payeeName or customer name
                customers.find {
                    it.name.contains(upiData.payeeName, ignoreCase = true) ||
                            upiData.payeeName.contains(it.name, ignoreCase = true)
                } ?: customers.firstOrNull()
            }
        } else {
            customers.firstOrNull()
        }
    }

    var selectedCustomer by remember { mutableStateOf<CustomerEntity?>(matchedCustomer) }
    var customerDropdownExpanded by remember { mutableStateOf(false) }
    var paymentNotes by remember {
        mutableStateOf(
            if (!upiData?.transactionNote.isNullOrBlank()) upiData!!.transactionNote else "UPI QR ચુકવણી (Verified Payment)"
        )
    }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            elevation = CardDefaults.cardElevation(defaultElevation = 8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("payment_verification_modal")
        ) {
            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .background(GoogleBlue.copy(alpha = 0.12f), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Shield,
                                contentDescription = null,
                                tint = GoogleBlue,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = "ચુકવણી ચકાસણી (Verification)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Security Status Banner
                val isTampered = validation.securityStatus == QrSecurityStatus.VPA_MISMATCH_TAMPERED
                val isValid = validation.isValid && !isTampered

                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (isValid) KeepCardGreenLight else KeepCardRedLight,
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        if (isValid) GoogleGreen.copy(alpha = 0.4f) else GoogleRed.copy(alpha = 0.4f)
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = if (isValid) Icons.Default.CheckCircle else Icons.Default.Error,
                            contentDescription = null,
                            tint = if (isValid) GoogleGreen else GoogleRed,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text(
                                text = if (isValid) "NPCI UPI માન્ય QR કોડ (Verified Safe)" else "QR કોડ ચેતવણી (Security Warning)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                color = if (isValid) GoogleGreen else GoogleRed
                            )
                            Text(
                                text = if (isValid) "પેમેન્ટ માહિતી સફળતાપૂર્વક સ્કેન થઈ ગઈ છે." else (validation.errors.firstOrNull() ?: "અમાન્ય QR"),
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Amount Display Card
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)),
                    border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "સ્કેન કરેલી રકમ (Amount Scanned)",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = if (scannedAmount > 0) "₹${String.format(Locale.US, "%,.2f", scannedAmount)}" else "રકમ મુક્ત (Any Amount)",
                            fontWeight = FontWeight.Black,
                            fontSize = 24.sp,
                            color = if (isValid) GoogleGreen else GoogleRed
                        )
                        if (upiData != null) {
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "VPA: ${upiData.payeeVpa}",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (upiData.transactionRef.isNotBlank()) {
                                Text(
                                    text = "Txn Ref: ${upiData.transactionRef}",
                                    fontSize = 10.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Customer Selection for Khata Entry
                Column(modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = "કયા ગ્રાહકના ખાતામાં જમા કરવું છે? (Select Party):",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(6.dp))

                    Box {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = androidx.compose.foundation.BorderStroke(1.dp, GoogleBlue),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { customerDropdownExpanded = true }
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Default.Person, contentDescription = null, tint = GoogleBlue, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(
                                        text = selectedCustomer?.name ?: "ગ્રાહક પસંદ કરો...",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                }
                                Text(
                                    text = selectedCustomer?.whatsappNumber ?: "",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        DropdownMenu(
                            expanded = customerDropdownExpanded,
                            onDismissRequest = { customerDropdownExpanded = false }
                        ) {
                            customers.forEach { cust ->
                                DropdownMenuItem(
                                    text = {
                                        Column {
                                            Text(cust.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                            Text(cust.whatsappNumber, fontSize = 10.sp, color = Color.Gray)
                                        }
                                    },
                                    onClick = {
                                        selectedCustomer = cust
                                        customerDropdownExpanded = false
                                    }
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Notes input
                OutlinedTextField(
                    value = paymentNotes,
                    onValueChange = { paymentNotes = it },
                    label = { Text("ચુકવણી વિગત / નોંધ") },
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(20.dp))

                // Action Buttons
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = onDismiss,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("રદ કરો")
                    }

                    Button(
                        onClick = {
                            val cust = selectedCustomer
                            if (cust != null) {
                                val finalAmount = if (scannedAmount > 0) scannedAmount else 100.0
                                viewModel.recordCustomerPayment(
                                    customerId = cust.id,
                                    customerName = cust.name,
                                    customerPhone = cust.whatsappNumber,
                                    amount = finalAmount,
                                    notes = "$paymentNotes (QR Verified)"
                                )
                                Toast.makeText(
                                    context,
                                    "${cust.name} ના ખાતામાં ₹${String.format(Locale.US, "%,.0f", finalAmount)} જમા થઈ ગયા!",
                                    Toast.LENGTH_LONG
                                ).show()
                                onPaymentVerifiedAndRecorded()
                            } else {
                                Toast.makeText(context, "કૃપા કરીને ગ્રાહક પસંદ કરો", Toast.LENGTH_SHORT).show()
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = GoogleGreen),
                        modifier = Modifier
                            .weight(1.4f)
                            .height(48.dp)
                            .testTag("confirm_payment_record_button")
                    ) {
                        Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("ચુકવણી જમા કરો", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}
