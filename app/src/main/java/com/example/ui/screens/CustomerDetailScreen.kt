package com.example.ui.screens

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.activity.compose.BackHandler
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
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.automirrored.filled.FactCheck
import androidx.compose.material.icons.automirrored.filled.Message
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Notifications
import com.example.notification.NotificationHelper
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.ui.dialogs.AddCustomerPaymentDialog
import com.example.ui.dialogs.EditCustomerDialog
import com.example.ui.dialogs.EditDueDialog
import com.example.viewmodel.UgharaniViewModel
import java.net.URLEncoder
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CustomerDetailScreen(
    customer: CustomerEntity,
    viewModel: UgharaniViewModel,
    onBack: () -> Unit,
    onOpenQr: (DueEntity) -> Unit,
    onSendReminder: (DueEntity) -> Unit,
    onCheckPayment: (DueEntity) -> Unit,
    onAddNewDueForCustomer: (CustomerEntity) -> Unit
) {
    val context = LocalContext.current
    BackHandler { onBack() }

    val profile by viewModel.profile.collectAsState()
    val dues by viewModel.dues.collectAsState()
    val customerDues = dues.filter { it.customerId == customer.id }
        .sortedByDescending { it.createdAt }

    val giveDues = customerDues.filter { it.transactionType == "GIVE" }
    val getDues = customerDues.filter { it.transactionType == "GET" }

    val totalGivePending = giveDues.filter { it.status != "paid" }.sumOf { it.amountInRupees }
    val totalGetRupees = getDues.sumOf { it.amountInRupees }
    val netBalanceRupees = totalGivePending - totalGetRupees

    var selectedFilter by remember { mutableStateOf("ALL") } // ALL, GIVE, GET

    val filteredEntries = when (selectedFilter) {
        "GIVE" -> giveDues
        "GET" -> getDues
        else -> customerDues
    }

    var showEditCustomerDialog by remember { mutableStateOf(false) }
    var showDeleteCustomerConfirm by remember { mutableStateOf(false) }
    var showAddPaymentDialog by remember { mutableStateOf(false) }
    var editingDue by remember { mutableStateOf<DueEntity?>(null) }
    var deletingDue by remember { mutableStateOf<DueEntity?>(null) }
    var menuExpanded by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = customer.name,
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 1
                        )
                        Text(
                            text = customer.whatsappNumber,
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = MaterialTheme.colorScheme.onSurface
                        )
                    }
                },
                actions = {
                    // Quick Call
                    IconButton(onClick = {
                        try {
                            context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${customer.whatsappNumber}")))
                        } catch (e: Exception) {
                            Toast.makeText(context, "Cannot open dialer", Toast.LENGTH_SHORT).show()
                        }
                    }) {
                        Icon(Icons.Default.Call, contentDescription = "Call", tint = MaterialTheme.colorScheme.primary)
                    }

                    // Direct WhatsApp
                    IconButton(onClick = {
                        val cleanPhone = customer.whatsappNumber.replace("+", "").replace(" ", "").trim()
                        val url = "https://api.whatsapp.com/send?phone=$cleanPhone"
                        try {
                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                        } catch (e: Exception) {
                            Toast.makeText(context, "WhatsApp not available", Toast.LENGTH_SHORT).show()
                        }
                    }) {
                        Icon(Icons.AutoMirrored.Filled.Message, contentDescription = "WhatsApp", tint = Color(0xFF25D366))
                    }

                    // Email Statement Notification
                    IconButton(onClick = {
                        val recipient = if (customer.notes.contains("@")) customer.notes.trim() else "vishalpravinbhai6@gmail.com"
                        NotificationHelper.sendEmailStatement(
                            context = context,
                            recipientEmail = recipient,
                            merchantBusiness = profile.businessName,
                            customerName = customer.name,
                            amountDue = if (netBalanceRupees > 0) netBalanceRupees else 0.0,
                            upiId = profile.upiId,
                            customNote = "તારીખ ${customer.createdAt} સુધીનો ખાતાવહી હિસાબ"
                        )
                    }) {
                        Icon(Icons.Default.Email, contentDescription = "Email Statement", tint = Color(0xFF2563EB))
                    }

                    // More Menu
                    Box {
                        IconButton(onClick = { menuExpanded = true }) {
                            Icon(Icons.Default.MoreVert, contentDescription = "Options")
                        }
                        DropdownMenu(
                            expanded = menuExpanded,
                            onDismissRequest = { menuExpanded = false }
                        ) {
                            DropdownMenuItem(
                                text = { Text("ગ્રાહક સુધારો (Edit Party)") },
                                leadingIcon = { Icon(Icons.Default.Edit, contentDescription = null) },
                                onClick = {
                                    menuExpanded = false
                                    showEditCustomerDialog = true
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("ઈમેઇલ હિસાબ યાદ (Email Statement)") },
                                leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = Color(0xFF2563EB)) },
                                onClick = {
                                    menuExpanded = false
                                    val recipient = if (customer.notes.contains("@")) customer.notes.trim() else "vishalpravinbhai6@gmail.com"
                                    NotificationHelper.sendEmailStatement(
                                        context = context,
                                        recipientEmail = recipient,
                                        merchantBusiness = profile.businessName,
                                        customerName = customer.name,
                                        amountDue = if (netBalanceRupees > 0) netBalanceRupees else 0.0,
                                        upiId = profile.upiId
                                    )
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("ખાતાવહી સ્ટેટમેન્ટ શેર (Share Statement)") },
                                leadingIcon = { Icon(Icons.Default.Share, contentDescription = null) },
                                onClick = {
                                    menuExpanded = false
                                    shareCustomerLedgerStatement(context, customer, customerDues, netBalanceRupees)
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("ગ્રાહક ડિલીટ કરો (Delete Party)", color = Color(0xFFEF4444)) },
                                leadingIcon = { Icon(Icons.Default.Delete, contentDescription = null, tint = Color(0xFFEF4444)) },
                                onClick = {
                                    menuExpanded = false
                                    showDeleteCustomerConfirm = true
                                }
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface)
            )
        },
        bottomBar = {
            // Iconic Khatabook Dual Bar: Red (YOU GAVE) & Green (YOU GOT)
            Surface(
                color = MaterialTheme.colorScheme.surface,
                tonalElevation = 8.dp,
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // You Gave (Red) -> Add Due Entry
                    Button(
                        onClick = { onAddNewDueForCustomer(customer) },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text(
                            text = "તમે આપ્યા ₹ (YOU GAVE)",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp
                        )
                    }

                    // You Got (Green) -> Record Payment Received
                    Button(
                        onClick = { showAddPaymentDialog = true },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A)),
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text(
                            text = "તમને મળ્યા ₹ (YOU GOT)",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Khatabook Prominent Net Balance Card
            item {
                Spacer(modifier = Modifier.height(10.dp))
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = if (netBalanceRupees > 0) "તમારે લેવાના છે (YOU WILL GET)" else if (netBalanceRupees < 0) "તમારે આપવાના છે (YOU WILL GIVE)" else "હિસાબ ક્લીયર છે (SETTLED)",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (netBalanceRupees > 0) Color(0xFFDC2626) else if (netBalanceRupees < 0) Color(0xFF16A34A) else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "₹${String.format(Locale.US, "%,.2f", if (netBalanceRupees < 0) -netBalanceRupees else netBalanceRupees)}",
                                    fontSize = 28.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (netBalanceRupees > 0) Color(0xFFDC2626) else if (netBalanceRupees < 0) Color(0xFF16A34A) else Color(0xFF10B981)
                                )
                            }

                            // WhatsApp Reminder or Share Statement Button
                            if (netBalanceRupees > 0) {
                                Button(
                                    onClick = {
                                        sendQuickWhatsAppReminder(context, customer, netBalanceRupees)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366)),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.height(38.dp)
                                ) {
                                    Icon(Icons.Default.Notifications, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("યાદ અપાવો", fontSize = 11.sp, color = Color.White, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                OutlinedButton(
                                    onClick = { shareCustomerLedgerStatement(context, customer, customerDues, netBalanceRupees) },
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.height(38.dp)
                                ) {
                                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("હિસાબ શેર", fontSize = 11.sp)
                                }
                            }
                        }

                        if (customer.notes.isNotBlank() || customer.address.isNotBlank()) {
                            Spacer(modifier = Modifier.height(10.dp))
                            val info = listOf(customer.address, customer.notes).filter { it.isNotBlank() }.joinToString(" • ")
                            Text(
                                text = info,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Spacer(modifier = Modifier.height(12.dp))
                        // Summary Stats Bar
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f), RoundedCornerShape(10.dp))
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "કુલ આપ્યા: ₹${String.format(Locale.US, "%,.0f", giveDues.sumOf { it.amountInRupees })}",
                                fontSize = 11.sp,
                                color = Color(0xFFDC2626),
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                text = "કુલ મળ્યા: ₹${String.format(Locale.US, "%,.0f", totalGetRupees)}",
                                fontSize = 11.sp,
                                color = Color(0xFF16A34A),
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                text = "એન્ટ્રીઓ: ${customerDues.size}",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Filter Chips (All, You Gave, You Got)
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "ખાતાવહી એન્ટ્રીઓ (Ledger Entries):",
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(
                            "ALL" to "બધા (${customerDues.size})",
                            "GIVE" to "આપ્યા (${giveDues.size})",
                            "GET" to "મળ્યા (${getDues.size})"
                        ).forEach { (key, label) ->
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (selectedFilter == key) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.clickable { selectedFilter = key }
                            ) {
                                Text(
                                    text = label,
                                    fontSize = 11.sp,
                                    fontWeight = if (selectedFilter == key) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selectedFilter == key) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }

            // Transactions List
            if (filteredEntries.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 40.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "કોઈ વ્યવહાર મળ્યો નથી.",
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "નવી ઉધાર અથવા જમા એન્ટ્રી માટે નીચે આપેલા બટનનો ઉપયોગ કરો.",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            } else {
                items(filteredEntries, key = { it.id }) { due ->
                    CustomerLedgerItemCard(
                        due = due,
                        onEdit = { editingDue = due },
                        onDelete = { deletingDue = due },
                        onOpenQr = { onOpenQr(due) },
                        onSendReminder = { onSendReminder(due) },
                        onCheckPayment = { onCheckPayment(due) },
                        onShareReceipt = {
                            shareSingleTransactionReceipt(context, customer, due)
                        }
                    )
                }
            }

            item {
                Spacer(modifier = Modifier.height(30.dp))
            }
        }
    }

    // Edit Customer Dialog
    if (showEditCustomerDialog) {
        EditCustomerDialog(
            customer = customer,
            onDismiss = { showEditCustomerDialog = false },
            onConfirm = { updated ->
                viewModel.updateCustomer(updated)
                showEditCustomerDialog = false
            }
        )
    }

    // Delete Customer Confirmation Dialog
    if (showDeleteCustomerConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteCustomerConfirm = false },
            title = { Text("ગ્રાહક ડિલીટ કરવો છે?", fontWeight = FontWeight.Bold) },
            text = { Text("${customer.name} અને તેના તમામ હિસાબની એન્ટ્રીઓ કાયમ માટે ડિલીટ થઈ જશે.") },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.deleteCustomer(customer)
                        showDeleteCustomerConfirm = false
                        onBack()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                ) {
                    Text("ડિલીટ કરો (Delete)", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteCustomerConfirm = false }) {
                    Text("રદ કરો (Cancel)")
                }
            }
        )
    }

    // Add Payment Dialog ("તમને મળ્યા")
    if (showAddPaymentDialog) {
        AddCustomerPaymentDialog(
            customer = customer,
            suggestedAmount = if (netBalanceRupees > 0) netBalanceRupees else 0.0,
            onDismiss = { showAddPaymentDialog = false },
            onConfirm = { amount, notes ->
                viewModel.recordCustomerPayment(customer.id, customer.name, customer.whatsappNumber, amount, notes)
                showAddPaymentDialog = false
                Toast.makeText(context, "₹$amount જમા નોંધાઈ ગયા!", Toast.LENGTH_SHORT).show()
            }
        )
    }

    // Edit Due Dialog
    editingDue?.let { due ->
        EditDueDialog(
            due = due,
            onDismiss = { editingDue = null },
            onConfirm = { updatedDue ->
                viewModel.updateDue(updatedDue)
                editingDue = null
            }
        )
    }

    // Delete Due Dialog
    deletingDue?.let { due ->
        AlertDialog(
            onDismissRequest = { deletingDue = null },
            title = { Text("એન્ટ્રી ડિલીટ કરવી છે?", fontWeight = FontWeight.Bold) },
            text = { Text("₹${due.amountInRupees} ની આ એન્ટ્રી કાયમ માટે ડિલીટ થઈ જશે.") },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.deleteDue(due)
                        deletingDue = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                ) {
                    Text("ડિલીટ કરો", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { deletingDue = null }) {
                    Text("રદ કરો")
                }
            }
        )
    }
}

@Composable
private fun CustomerLedgerItemCard(
    due: DueEntity,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onOpenQr: () -> Unit,
    onSendReminder: () -> Unit,
    onCheckPayment: () -> Unit,
    onShareReceipt: () -> Unit
) {
    val isGive = due.transactionType == "GIVE"
    val isPaid = due.status == "paid"

    val entryColor = if (isGive) Color(0xFFDC2626) else Color(0xFF16A34A)
    val badgeBg = if (isGive) Color(0xFFFEF2F2) else Color(0xFFF0FDF4)

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = androidx.compose.foundation.BorderStroke(
            1.dp,
            if (isGive) MaterialTheme.colorScheme.outlineVariant else Color(0xFF16A34A).copy(alpha = 0.3f)
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            // Header: Type Badge, Bill No, Date & Big Amount
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = badgeBg,
                            border = androidx.compose.foundation.BorderStroke(1.dp, entryColor.copy(alpha = 0.4f))
                        ) {
                            Text(
                                text = if (isGive) "ઉધાર આપ્યા (GAVE)" else "જમા મળ્યા (GOT)",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = entryColor,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }

                        if (!due.billNumber.isNullOrBlank()) {
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant
                            ) {
                                Text(
                                    text = "બિલ #${due.billNumber}",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = due.description.ifBlank { if (isGive) "ઉધાર વ્યવહાર" else "ચુકવણી જમા" },
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "તારીખ: ${due.dueDate} • Ref: ${due.transactionRef}",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                // Amount Column
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = if (isGive) "- ₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}" else "+ ₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}",
                        fontWeight = FontWeight.Black,
                        fontSize = 17.sp,
                        color = entryColor
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    if (isPaid && isGive) {
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = Color(0xFF16A34A).copy(alpha = 0.15f)
                        ) {
                            Text(
                                text = "✅ ચૂકવાયેલ (Settled)",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF16A34A),
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Action Buttons Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Edit / Delete icons
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    IconButton(onClick = onEdit, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(17.dp))
                    }
                    IconButton(onClick = onDelete, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color(0xFFEF4444), modifier = Modifier.size(17.dp))
                    }
                }

                // Contextual actions
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (isGive && !isPaid) {
                        OutlinedButton(
                            onClick = onOpenQr,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.height(32.dp)
                        ) {
                            Icon(Icons.Default.QrCode, contentDescription = null, modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("QR", fontSize = 10.sp)
                        }

                        OutlinedButton(
                            onClick = onSendReminder,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.height(32.dp)
                        ) {
                            Icon(Icons.Default.Notifications, contentDescription = null, tint = Color(0xFF25D366), modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("યાદ", fontSize = 10.sp)
                        }

                        OutlinedButton(
                            onClick = onCheckPayment,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.height(32.dp)
                        ) {
                            Icon(Icons.AutoMirrored.Filled.FactCheck, contentDescription = null, tint = Color(0xFF10B981), modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("ચેક", fontSize = 10.sp)
                        }
                    } else {
                        // Share receipt for settled or get transactions
                        OutlinedButton(
                            onClick = onShareReceipt,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.height(32.dp)
                        ) {
                            Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(3.dp))
                            Text("રસીદ શેર", fontSize = 10.sp)
                        }
                    }
                }
            }
        }
    }
}

private fun sendQuickWhatsAppReminder(context: Context, customer: CustomerEntity, pendingAmount: Double) {
    val cleanPhone = customer.whatsappNumber.replace("+", "").replace(" ", "").trim()
    val msg = "નમસ્તે ${customer.name} જી, આપના ખાતામાં ₹${String.format(Locale.US, "%,.2f", pendingAmount)} ની બાકી રકમ છે. કૃપા કરીને વહેલી તકે ચુકવણી કરવા વિનંતી. આભાર!"
    val encoded = URLEncoder.encode(msg, "UTF-8")
    val url = "https://api.whatsapp.com/send?phone=$cleanPhone&text=$encoded"
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    } catch (e: Exception) {
        Toast.makeText(context, "WhatsApp cannot be opened", Toast.LENGTH_SHORT).show()
    }
}

private fun shareSingleTransactionReceipt(context: Context, customer: CustomerEntity, due: DueEntity) {
    val typeName = if (due.transactionType == "GIVE") "ઉધાર (Credit)" else "ચુકવણી જમા (Payment Received)"
    val text = """
        🧾 *ખાતાવહી વ્યવહાર રસીદ (Transaction Receipt)*
        ગ્રાહક: ${customer.name}
        મોબાઈલ: ${customer.whatsappNumber}
        ---------------------------------
        વ્યવહાર: $typeName
        તારીખ: ${due.dueDate}
        રકમ: ₹${due.amountInRupees}
        વિગત: ${due.description}
        Ref #: ${due.transactionRef}
        ---------------------------------
        આભાર!
    """.trimIndent()

    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, "${customer.name} - વ્યવહાર રસીદ")
        putExtra(Intent.EXTRA_TEXT, text)
    }
    try {
        context.startActivity(Intent.createChooser(intent, "રસીદ શેર કરો"))
    } catch (e: Exception) {
        Toast.makeText(context, "Cannot share", Toast.LENGTH_SHORT).show()
    }
}

private fun shareCustomerLedgerStatement(
    context: Context,
    customer: CustomerEntity,
    dues: List<DueEntity>,
    netBalance: Double
) {
    val sb = StringBuilder()
    sb.append("📋 *ખાતાવહી હિસાબ પત્રક (Ledger Statement)*\n")
    sb.append("ગ્રાહક: ${customer.name}\n")
    sb.append("મોબાઈલ: ${customer.whatsappNumber}\n")
    sb.append("---------------------------------\n")
    if (dues.isEmpty()) {
        sb.append("હાલમાં કોઈ વ્યવહાર નોંધાયેલ નથી.\n")
    } else {
        dues.forEachIndexed { i, due ->
            val sign = if (due.transactionType == "GIVE") "[-] ઉધાર" else "[+] જમા"
            sb.append("${i + 1}. ${due.dueDate}: $sign ₹${due.amountInRupees} - ${due.description}\n")
        }
    }
    sb.append("---------------------------------\n")
    val balanceLabel = if (netBalance > 0) "ચોખ્ખી બાકી રકમ (You'll Get): ₹$netBalance" else if (netBalance < 0) "એડવાન્સ જમા (You'll Give): ₹${-netBalance}" else "હિસાબ ક્લીયર (Settled): ₹0"
    sb.append("💰 *$balanceLabel*\n\n")
    sb.append("આભાર! આપના વ્યવહાર માટે ધન્યવાદ.")

    val shareIntent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, "${customer.name} - ખાતાવહી હિસાબ")
        putExtra(Intent.EXTRA_TEXT, sb.toString())
    }
    try {
        context.startActivity(Intent.createChooser(shareIntent, "હિસાબ શેર કરો"))
    } catch (e: Exception) {
        Toast.makeText(context, "Cannot share statement", Toast.LENGTH_SHORT).show()
    }
}
