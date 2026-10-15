package com.example.ui.components

import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.data.entities.CustomerEntity
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

@Composable
fun AddDueDialog(
    customers: List<CustomerEntity>,
    initialCustomer: CustomerEntity? = null,
    initialTransactionType: String = "GIVE", // "GIVE" (You gave/ઉધાર) or "GET" (You got/જમા)
    onDismiss: () -> Unit,
    onConfirm: (
        customerId: String,
        customerName: String,
        customerPhone: String,
        amount: Double,
        dueDate: String,
        desc: String,
        transactionType: String,
        billNumber: String?
    ) -> Unit
) {
    var selectedCustomer by remember { mutableStateOf(initialCustomer ?: customers.firstOrNull()) }
    var customerDropdownExpanded by remember { mutableStateOf(false) }

    var transactionType by remember { mutableStateOf(initialTransactionType) } // "GIVE" or "GET"
    var manualCustomerName by remember { mutableStateOf("") }
    var manualCustomerPhone by remember { mutableStateOf("+91") }
    var amountInput by remember { mutableStateOf("") }
    var billNumberInput by remember { mutableStateOf("") }
    var descriptionInput by remember { mutableStateOf("") }

    val todayStr = remember {
        SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
    }
    val yesterdayStr = remember {
        val cal = Calendar.getInstance()
        cal.add(Calendar.DAY_OF_YEAR, -1)
        SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(cal.time)
    }
    var dueDateInput by remember { mutableStateOf(todayStr) }
    var isSaving by remember { mutableStateOf(false) }

    val cleanAmountStr = amountInput.trim().replace(",", "")
    val parsedAmount = cleanAmountStr.toDoubleOrNull() ?: 0.0
    val isAmountValid = parsedAmount > 0.0

    val primaryColor = if (transactionType == "GIVE") Color(0xFFDC2626) else Color(0xFF16A34A)
    val lightBg = if (transactionType == "GIVE") Color(0xFFFEF2F2) else Color(0xFFF0FDF4)

    val quickAmounts = listOf(100, 500, 1000, 2000, 5000)
    val quickNotes = if (transactionType == "GIVE") {
        listOf("કરિયાણું", "દૂધ/ડેરી", "કાપડ", "માલ સામાન", "ઉધાર રોકડ")
    } else {
        listOf("રોકડ ચુકવણી", "UPI પેમેન્ટ", "ખાતું ચૂકતે", "ભાગીદારી", "ચેક")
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
                            text = if (transactionType == "GIVE") "તમે આપ્યા (You Gave ₹)" else "તમને મળ્યા (You Got ₹)",
                            fontWeight = FontWeight.Black,
                            fontSize = 18.sp,
                            color = primaryColor
                        )
                        Text(
                            text = if (transactionType == "GIVE") "ઉધાર એન્ટ્રી • ગ્રાહક પાસેથી લેવાના" else "જમા એન્ટ્રી • રકમ પ્રાપ્ત થઈ",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Toggle Khatabook Type Tabs (only if not pre-locked, or switchable)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.surfaceVariant, RoundedCornerShape(12.dp))
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    // GIVE Button (Red)
                    Surface(
                        shape = RoundedCornerShape(9.dp),
                        color = if (transactionType == "GIVE") Color(0xFFDC2626) else Color.Transparent,
                        modifier = Modifier
                            .weight(1f)
                            .clickable { transactionType = "GIVE" }
                    ) {
                        Box(modifier = Modifier.padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                            Text(
                                text = "તમે આપ્યા (GAVE)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                color = if (transactionType == "GIVE") Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    // GET Button (Green)
                    Surface(
                        shape = RoundedCornerShape(9.dp),
                        color = if (transactionType == "GET") Color(0xFF16A34A) else Color.Transparent,
                        modifier = Modifier
                            .weight(1f)
                            .clickable { transactionType = "GET" }
                    ) {
                        Box(modifier = Modifier.padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                            Text(
                                text = "તમને મળ્યા (GOT)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                color = if (transactionType == "GET") Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Customer Selection Display
                if (initialCustomer != null) {
                    // Pre-locked customer
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .background(MaterialTheme.colorScheme.primaryContainer, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Person, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = initialCustomer.name,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = initialCustomer.whatsappNumber,
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else if (customers.isNotEmpty()) {
                    // Customer dropdown
                    Box(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = selectedCustomer?.name ?: "ગ્રાહક પસંદ કરો",
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("પાર્ટી / ગ્રાહક પસંદ કરો (Customer)*") },
                            trailingIcon = { Icon(Icons.Default.ArrowDropDown, contentDescription = null) },
                            leadingIcon = { Icon(Icons.Default.Person, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { customerDropdownExpanded = true },
                            shape = RoundedCornerShape(12.dp)
                        )
                        DropdownMenu(
                            expanded = customerDropdownExpanded,
                            onDismissRequest = { customerDropdownExpanded = false }
                        ) {
                            customers.forEach { cust ->
                                DropdownMenuItem(
                                    text = {
                                        Column {
                                            Text(cust.name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                            Text(cust.whatsappNumber, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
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
                } else {
                    // Manual entry
                    OutlinedTextField(
                        value = manualCustomerName,
                        onValueChange = { manualCustomerName = it },
                        label = { Text("ગ્રાહકનું નામ (Customer Name)*") },
                        leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedTextField(
                        value = manualCustomerPhone,
                        onValueChange = { manualCustomerPhone = it },
                        label = { Text("મોબાઈલ નંબર (Mobile Number)*") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Big Rupee Amount Input
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = lightBg,
                    border = androidx.compose.foundation.BorderStroke(1.5.dp, primaryColor.copy(alpha = 0.5f))
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = if (transactionType == "GIVE") "ઉધાર રકમ (Amount Given ₹)*" else "મળેલી રકમ (Amount Received ₹)*",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = primaryColor
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "₹",
                                fontSize = 28.sp,
                                fontWeight = FontWeight.Black,
                                color = primaryColor
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            OutlinedTextField(
                                value = amountInput,
                                onValueChange = { input ->
                                    if (input.all { it.isDigit() || it == '.' }) {
                                        amountInput = input
                                    }
                                },
                                placeholder = { Text("0", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = primaryColor.copy(alpha = 0.4f)) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                textStyle = androidx.compose.ui.text.TextStyle(
                                    fontSize = 26.sp,
                                    fontWeight = FontWeight.Black,
                                    color = primaryColor
                                ),
                                modifier = Modifier.fillMaxWidth(),
                                singleLine = true,
                                colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = Color.Transparent,
                                    unfocusedBorderColor = Color.Transparent
                                )
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                // Quick Amount Chips
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(quickAmounts) { addVal ->
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.clickable {
                                val current = amountInput.toDoubleOrNull() ?: 0.0
                                val updated = current + addVal
                                amountInput = if (updated % 1.0 == 0.0) updated.toInt().toString() else updated.toString()
                            }
                        ) {
                            Text(
                                text = "+₹$addVal",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Date Selector & Bill Number
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Date chips or input
                    OutlinedTextField(
                        value = dueDateInput,
                        onValueChange = { dueDateInput = it },
                        label = { Text("તારીખ (Date)") },
                        leadingIcon = { Icon(Icons.Default.DateRange, contentDescription = null, modifier = Modifier.size(16.dp)) },
                        modifier = Modifier.weight(1.1f),
                        shape = RoundedCornerShape(12.dp),
                        singleLine = true
                    )

                    OutlinedTextField(
                        value = billNumberInput,
                        onValueChange = { billNumberInput = it },
                        label = { Text("બિલ # (Bill No)") },
                        placeholder = { Text("INV-01") },
                        leadingIcon = { Icon(Icons.Default.Receipt, contentDescription = null, modifier = Modifier.size(16.dp)) },
                        modifier = Modifier.weight(0.9f),
                        shape = RoundedCornerShape(12.dp),
                        singleLine = true
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                // Quick Date Helpers
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = if (dueDateInput == todayStr) primaryColor.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surfaceVariant,
                        modifier = Modifier.clickable { dueDateInput = todayStr }
                    ) {
                        Text(
                            text = "આજે (Today)",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (dueDateInput == todayStr) primaryColor else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = if (dueDateInput == yesterdayStr) primaryColor.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surfaceVariant,
                        modifier = Modifier.clickable { dueDateInput = yesterdayStr }
                    ) {
                        Text(
                            text = "ગઈકાલે (Yesterday)",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (dueDateInput == yesterdayStr) primaryColor else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Description
                OutlinedTextField(
                    value = descriptionInput,
                    onValueChange = { descriptionInput = it },
                    label = { Text("વિગત / વસ્તુઓની નોંધ (Description)") },
                    placeholder = { Text(if (transactionType == "GIVE") "દા.ત. કરિયાણાનો સામાન, લોટ #42" else "દા.ત. ગૂગલ પે / રોકડ મળ્યા") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    singleLine = true
                )

                Spacer(modifier = Modifier.height(6.dp))

                // Quick Description suggestions
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(quickNotes) { note ->
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.clickable { descriptionInput = note }
                        ) {
                            Text(
                                text = note,
                                fontSize = 10.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                // Submit Button with double-click guard
                Button(
                    onClick = {
                        if (isSaving) return@Button
                        isSaving = true

                        val cust = initialCustomer ?: selectedCustomer
                        val cId = cust?.id ?: ("cust_" + System.currentTimeMillis())
                        val cName = cust?.name ?: manualCustomerName.ifBlank { "Party" }
                        val cPhone = cust?.whatsappNumber ?: manualCustomerPhone.ifBlank { "+919876543210" }

                        onConfirm(
                            cId,
                            cName,
                            cPhone,
                            parsedAmount,
                            dueDateInput,
                            descriptionInput.ifBlank { if (transactionType == "GIVE") "ઉધાર એન્ટ્રી (Credit)" else "જમા રકમ (Payment Received)" },
                            transactionType,
                            billNumberInput.ifBlank { null }
                        )
                        onDismiss()
                    },
                    enabled = isAmountValid && (initialCustomer != null || selectedCustomer != null || manualCustomerName.isNotBlank()) && !isSaving,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = primaryColor)
                ) {
                    Text(
                        text = if (isSaving) "સેવ થઈ રહ્યું છે..." else if (transactionType == "GIVE") "ઉધાર એન્ટ્રી સેવ કરો (SAVE GAVE)" else "જમા એન્ટ્રી સેવ કરો (SAVE GOT)",
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp
                    )
                }
            }
        }
    }
}
