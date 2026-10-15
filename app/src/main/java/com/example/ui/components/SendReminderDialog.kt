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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.data.entities.DueEntity
import com.example.data.entities.ProfileEntity
import com.example.upi.UpiManager
import com.example.upi.UpiPaymentData
import java.net.URLEncoder
import java.util.Locale

@Composable
fun SendReminderDialog(
    due: DueEntity,
    profile: ProfileEntity,
    language: String,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    var selectedTone by remember { mutableStateOf(profile.defaultTone) } // 'polite', 'friendly', 'firm'

    val upiData = UpiPaymentData(
        payeeVpa = profile.upiId,
        payeeName = profile.businessName,
        amount = due.amountInRupees,
        transactionNote = "${due.description} (#${due.transactionRef})",
        transactionRef = due.transactionRef
    )
    val upiUri = UpiManager.buildUpiUri(upiData)
    val formattedAmount = String.format(Locale.US, "%,.2f", due.amountInRupees)

    // Build template message based on tone and language
    val message = remember(selectedTone, language) {
        when (language) {
            "gu" -> when (selectedTone) {
                "friendly" -> "કેમ છો ${due.customerName}! 😊\n${profile.businessName} ના ₹$formattedAmount ની રકમ ${due.dueDate} સુધી બાકી છે. અહીં UPI થી સરળતાથી ચૂકવી શકો છો: $upiUri\nઆભાર!"
                "firm" -> "નમસ્તે ${due.customerName},\n${profile.businessName} ના ₹$formattedAmount ની ચુકવણી ${due.dueDate} થી બાકી છે. કૃપા કરીને વહેલી તકે નીચેની લિંકથી ચુકવણી કરો: $upiUri\nવિલંબ ટાળવા વિનંતી. ⚠️"
                else -> "નમસ્તે ${due.customerName} 🙏\n${profile.businessName} તરફથી નમ્ર યાદ: ₹$formattedAmount ની રકમ ${due.dueDate} સુધી બાકી છે. અહીં સરળતાથી ચૂકવી શકો છો: $upiUri\nઆભાર!"
            }
            "hi" -> when (selectedTone) {
                "friendly" -> "नमस्ते ${due.customerName}! 😊\n${profile.businessName} का ₹$formattedAmount ${due.dueDate} तक बाकी है। कृपया इस लिंक से भुगतान करें: $upiUri\nधन्यवाद!"
                "firm" -> "नमस्ते ${due.customerName},\n${profile.businessName} का ₹$formattedAmount भुगतान ${due.dueDate} से बाकी है। कृपया तुरंत भुगतान करें: $upiUri ⚠️"
                else -> "नमस्ते ${due.customerName} 🙏\n${profile.businessName} की ओर से विनम्र याद: ₹$formattedAmount की राशि ${due.dueDate} तक बाकी है। यहाँ आसानी से भुगतान करें: $upiUri\nधन्यवाद!"
            }
            else -> when (selectedTone) {
                "friendly" -> "Hi ${due.customerName}! 😊\nA quick note from ${profile.businessName}: ₹$formattedAmount is due by ${due.dueDate}. You can clear it instantly via UPI: $upiUri\nThanks!"
                "firm" -> "Dear ${due.customerName},\nThis is an urgent notice from ${profile.businessName}: Payment of ₹$formattedAmount has been overdue since ${due.dueDate}. Please clear immediately: $upiUri ⚠️"
                else -> "Hello ${due.customerName} 🙏\nA gentle reminder from ${profile.businessName}: ₹$formattedAmount is due by ${due.dueDate}. You can pay easily here: $upiUri\nThank you!"
            }
        }
    }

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
                            text = "વોટ્સએપ રીમાઇન્ડર (WhatsApp Reminder)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${due.customerName} • ${due.customerPhone}",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Tone selector chips
                Text(
                    text = "રીમાઇન્ડર શૈલી (Tone):",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(6.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ToneChip(
                        label = "નમ્ર 🙏",
                        isSelected = selectedTone == "polite",
                        onClick = { selectedTone = "polite" },
                        modifier = Modifier.weight(1f)
                    )
                    ToneChip(
                        label = "મિત્રતા 😊",
                        isSelected = selectedTone == "friendly",
                        onClick = { selectedTone = "friendly" },
                        modifier = Modifier.weight(1f)
                    )
                    ToneChip(
                        label = "કડક ⚠️",
                        isSelected = selectedTone == "firm",
                        onClick = { selectedTone = "firm" },
                        modifier = Modifier.weight(1f)
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Live Preview Bubble
                Text(
                    text = "સંદેશ પૂર્વાવલોકન (Message Preview):",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(6.dp))

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.35f),
                    border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.secondary.copy(alpha = 0.4f))
                ) {
                    Text(
                        text = message,
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurface,
                        lineHeight = 18.sp,
                        modifier = Modifier.padding(14.dp)
                    )
                }

                Spacer(modifier = Modifier.height(18.dp))

                // Send WhatsApp Button
                Button(
                    onClick = {
                        val cleanPhone = due.customerPhone.replace("+", "").replace(" ", "").trim()
                        val url = "https://api.whatsapp.com/send?phone=$cleanPhone&text=${URLEncoder.encode(message, "UTF-8")}"
                        try {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                            context.startActivity(intent)
                        } catch (e: Exception) {
                            Toast.makeText(context, "Cannot open WhatsApp application", Toast.LENGTH_SHORT).show()
                        }
                        onDismiss()
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366))
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Send,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "વોટ્સએપ પર મોકલો (Send on WhatsApp)",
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
private fun ToneChip(
    label: String,
    isSelected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = if (isSelected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
        border = androidx.compose.foundation.BorderStroke(
            1.dp,
            if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant
        ),
        modifier = modifier.clickable { onClick() }
    ) {
        Box(
            modifier = Modifier.padding(vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = label,
                fontSize = 12.sp,
                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                color = if (isSelected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
