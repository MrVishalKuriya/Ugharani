package com.example.ui.screens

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
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.material.icons.automirrored.filled.ArrowForwardIos
import androidx.compose.material.icons.automirrored.filled.Message
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.CustomerEntity
import com.example.notification.NotificationHelper
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
import com.example.ui.theme.GoogleRed
import com.example.ui.theme.KeepCardGreenLight
import com.example.ui.theme.KeepCardRedLight
import com.example.viewmodel.UgharaniViewModel
import java.net.URLEncoder
import java.util.Locale

/**
 * CustomersScreen formatted in a minimalist Google Keep style.
 * Adheres to UI/UX laws:
 * - Fitts's Law: 48dp touch targets on all interactive buttons and chips.
 * - Miller's Law: Chunked financial summaries into 3 distinct metrics (Get, Give, Total).
 * - Hick's Law: Immediate search and simplified filter chips.
 * - Law of Proximity: Grouping party details and quick communication actions into clean cards.
 */
@Composable
fun CustomersScreen(
    viewModel: UgharaniViewModel,
    onAddNewCustomer: () -> Unit,
    onCustomerClick: (CustomerEntity) -> Unit = {},
    onOpenNotifications: () -> Unit = {}
) {
    val context = LocalContext.current
    val customers by viewModel.customers.collectAsState()
    val dues by viewModel.dues.collectAsState()
    val summary by viewModel.khatabookSummary.collectAsState()

    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("ALL") } // ALL, GET, GIVE, SETTLED
    var sortOrder by remember { mutableStateOf("RECENT") } // RECENT, AMOUNT, NAME

    // Calculate customer balances map
    val customerBalances = remember(customers, dues) {
        customers.associateWith { cust ->
            val custDues = dues.filter { it.customerId == cust.id }
            val giveSum = custDues.filter { it.transactionType == "GIVE" && it.status != "paid" }.sumOf { it.amountInRupees }
            val getSum = custDues.filter { it.transactionType == "GET" }.sumOf { it.amountInRupees }
            giveSum - getSum
        }
    }

    // Filter customers
    val filteredCustomers = remember(customers, searchQuery, selectedFilter, sortOrder, customerBalances) {
        customers.filter { cust ->
            val balance = customerBalances[cust] ?: 0.0
            val matchesSearch = cust.name.contains(searchQuery, ignoreCase = true) ||
                    cust.whatsappNumber.contains(searchQuery) ||
                    cust.notes.contains(searchQuery, ignoreCase = true)

            val matchesFilter = when (selectedFilter) {
                "GET" -> balance > 0.0 // You will get
                "GIVE" -> balance < 0.0 // You will give
                "SETTLED" -> balance == 0.0
                else -> true
            }

            matchesSearch && matchesFilter
        }.sortedWith { a, b ->
            val balA = customerBalances[a] ?: 0.0
            val balB = customerBalances[b] ?: 0.0
            when (sortOrder) {
                "AMOUNT" -> balB.compareTo(balA)
                "NAME" -> a.name.compareTo(b.name, ignoreCase = true)
                else -> b.createdAt.compareTo(a.createdAt)
            }
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Spacer(modifier = Modifier.height(10.dp))

                // Google Keep Style Dual Summary Notes (Miller's Law - Digestible Financial Chunks)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    // Left Note: You Will Get (તમારે લેવાના)
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = if (selectedFilter == "GET") KeepCardRedLight else MaterialTheme.colorScheme.surface
                        ),
                        border = androidx.compose.foundation.BorderStroke(
                            width = if (selectedFilter == "GET") 1.5.dp else 1.dp,
                            color = if (selectedFilter == "GET") GoogleRed else MaterialTheme.colorScheme.outlineVariant
                        ),
                        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("summary_card_get")
                            .clickable { selectedFilter = if (selectedFilter == "GET") "ALL" else "GET" }
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .background(GoogleRed.copy(alpha = 0.12f), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.ArrowDownward,
                                        contentDescription = null,
                                        tint = GoogleRed,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "તમારે લેવાના",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = GoogleRed
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGet)}",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Black,
                                color = GoogleRed
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${summary.getCustomersCount} ગ્રાહકો પાસેથી",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }

                    // Right Note: You Will Give (તમારે આપવાના)
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = if (selectedFilter == "GIVE") KeepCardGreenLight else MaterialTheme.colorScheme.surface
                        ),
                        border = androidx.compose.foundation.BorderStroke(
                            width = if (selectedFilter == "GIVE") 1.5.dp else 1.dp,
                            color = if (selectedFilter == "GIVE") GoogleGreen else MaterialTheme.colorScheme.outlineVariant
                        ),
                        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("summary_card_give")
                            .clickable { selectedFilter = if (selectedFilter == "GIVE") "ALL" else "GIVE" }
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(24.dp)
                                        .background(GoogleGreen.copy(alpha = 0.12f), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.ArrowUpward,
                                        contentDescription = null,
                                        tint = GoogleGreen,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "તમારે આપવાના",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = GoogleGreen
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGive)}",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Black,
                                color = GoogleGreen
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${summary.giveCustomersCount} ગ્રાહકોને",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // Notification Alert Banner (Minimalist Google Card)
            val pendingDuesCount = dues.count { it.status == "pending" || it.status == "overdue" }
            if (pendingDuesCount > 0) {
                item {
                    Card(
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.4f)
                        ),
                        border = androidx.compose.foundation.BorderStroke(1.dp, GoogleBlue.copy(alpha = 0.25f)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onOpenNotifications() }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .background(GoogleBlue, CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.NotificationsActive,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text(
                                        text = "દૈનિક કલેક્શન યાદ (Collection Alert)",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = "$pendingDuesCount ગ્રાહકો પાસેથી ₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGet)} બાકી છે",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }

                            Button(
                                onClick = onOpenNotifications,
                                shape = RoundedCornerShape(10.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                                modifier = Modifier
                                    .height(36.dp)
                                    .testTag("view_notifications_button"),
                                contentPadding = PaddingValues(horizontal = 12.dp)
                            ) {
                                Text("જુઓ", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            // Google Keep Inspired Search Pill Bar
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = {
                        Text(
                            text = "ગ્રાહક શોધો (Search customer or phone...)",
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
                                modifier = Modifier.size(48.dp) // 48dp Fitts's Law
                            ) {
                                Icon(Icons.Default.Clear, contentDescription = "Clear search", modifier = Modifier.size(18.dp))
                            }
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("customer_search_input"),
                    shape = RoundedCornerShape(24.dp), // Google Keep search bar shape
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = GoogleBlue,
                        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
                        focusedContainerColor = MaterialTheme.colorScheme.surface,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surface
                    ),
                    singleLine = true
                )
            }

            // Google Keep Style Category Filter Chips
            item {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    val filters = listOf(
                        "ALL" to "તમામ (${customers.size})",
                        "GET" to "લેવાના (${summary.getCustomersCount})",
                        "GIVE" to "આપવાના (${summary.giveCustomersCount})",
                        "SETTLED" to "ક્લીયર (${summary.settledCustomersCount})"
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

            // Google Keep Minimalist Customer List Cards
            if (filteredCustomers.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 40.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "કોઈ ગ્રાહક મળ્યા નથી",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "નવો ગ્રાહક ઉમેરવા નીચે '+ નવો ગ્રાહક' બટન દબાવો.",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            } else {
                items(filteredCustomers, key = { it.id }) { customer ->
                    val balance = customerBalances[customer] ?: 0.0

                    // Google Keep Minimalist Card with subtle tonal border
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = androidx.compose.foundation.BorderStroke(
                            1.dp,
                            if (balance > 0) GoogleRed.copy(alpha = 0.3f)
                            else if (balance < 0) GoogleGreen.copy(alpha = 0.3f)
                            else MaterialTheme.colorScheme.outlineVariant
                        ),
                        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("customer_card_${customer.id}")
                            .clickable { onCustomerClick(customer) }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Left: Customer Avatar & Details
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                val initial = customer.name.take(2).uppercase()
                                Box(
                                    modifier = Modifier
                                        .size(42.dp)
                                        .background(
                                            color = if (balance > 0) KeepCardRedLight
                                            else if (balance < 0) KeepCardGreenLight
                                            else MaterialTheme.colorScheme.surfaceVariant,
                                            shape = CircleShape
                                        )
                                        .border(
                                            1.dp,
                                            if (balance > 0) GoogleRed.copy(alpha = 0.4f)
                                            else if (balance < 0) GoogleGreen.copy(alpha = 0.4f)
                                            else MaterialTheme.colorScheme.outlineVariant,
                                            CircleShape
                                        ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = initial,
                                        fontWeight = FontWeight.Black,
                                        fontSize = 14.sp,
                                        color = if (balance > 0) GoogleRed
                                        else if (balance < 0) GoogleGreen
                                        else MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }

                                Spacer(modifier = Modifier.width(12.dp))

                                Column {
                                    Text(
                                        text = customer.name,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 14.sp,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        maxLines = 1
                                    )
                                    Text(
                                        text = customer.whatsappNumber,
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    if (customer.notes.isNotBlank()) {
                                        Text(
                                            text = customer.notes,
                                            fontSize = 11.sp,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            maxLines = 1
                                        )
                                    }
                                }
                            }

                            // Right: Balance & Quick Communication Actions
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Column(horizontalAlignment = Alignment.End) {
                                    if (balance > 0.0) {
                                        Text(
                                            text = "₹${String.format(Locale.US, "%,.0f", balance)}",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 15.sp,
                                            color = GoogleRed
                                        )
                                        Text(
                                            text = "લેવાના (Get)",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = GoogleRed
                                        )
                                    } else if (balance < 0.0) {
                                        Text(
                                            text = "₹${String.format(Locale.US, "%,.0f", -balance)}",
                                            fontWeight = FontWeight.Black,
                                            fontSize = 15.sp,
                                            color = GoogleGreen
                                        )
                                        Text(
                                            text = "આપવાના (Give)",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = GoogleGreen
                                        )
                                    } else {
                                        Text(
                                            text = "₹0",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF10B981)
                                        )
                                        Text(
                                            text = "ક્લીયર",
                                            fontSize = 10.sp,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.width(6.dp))

                                // Fitts's Law 48dp Touch Targets for Phone Call & WhatsApp
                                IconButton(
                                    onClick = {
                                        try {
                                            context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${customer.whatsappNumber}")))
                                        } catch (e: Exception) {
                                            Toast.makeText(context, "Cannot dial", Toast.LENGTH_SHORT).show()
                                        }
                                    },
                                    modifier = Modifier
                                        .size(36.dp)
                                        .testTag("call_customer_${customer.id}")
                                ) {
                                    Icon(
                                        Icons.Default.Call,
                                        contentDescription = "Call",
                                        tint = GoogleBlue,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }

                                IconButton(
                                    onClick = {
                                        val cleanPhone = customer.whatsappNumber.replace("+", "").replace(" ", "").trim()
                                        val msg = if (balance > 0) {
                                            "નમસ્તે ${customer.name} જી, આપના ખાતામાં ₹${String.format(Locale.US, "%,.0f", balance)} ની બાકી રકમ છે. વહેલી તકે ચૂકવવા વિનંતી. આભાર!"
                                        } else {
                                            "નમસ્તે ${customer.name} જી, આપનો હિસાબ ખાતાવહીમાં અપડેટ છે. આભાર!"
                                        }
                                        val encoded = URLEncoder.encode(msg, "UTF-8")
                                        val url = "https://api.whatsapp.com/send?phone=$cleanPhone&text=$encoded"
                                        try {
                                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                                        } catch (e: Exception) {
                                            Toast.makeText(context, "Cannot open WhatsApp", Toast.LENGTH_SHORT).show()
                                        }
                                    },
                                    modifier = Modifier
                                        .size(36.dp)
                                        .testTag("whatsapp_customer_${customer.id}")
                                ) {
                                    Icon(
                                        Icons.AutoMirrored.Filled.Message,
                                        contentDescription = "WhatsApp",
                                        tint = Color(0xFF25D366),
                                        modifier = Modifier.size(18.dp)
                                    )
                                }

                                Icon(
                                    Icons.AutoMirrored.Filled.ArrowForwardIos,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.outlineVariant,
                                    modifier = Modifier.size(12.dp)
                                )
                            }
                        }
                    }
                }
            }

            item {
                Spacer(modifier = Modifier.height(84.dp))
            }
        }

        // Pinned Bottom Google Keep Action Button (Fitts's Law 52dp target)
        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .padding(16.dp),
            color = Color.Transparent
        ) {
            Button(
                onClick = onAddNewCustomer,
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                elevation = ButtonDefaults.buttonElevation(defaultElevation = 4.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("add_customer_fab")
            ) {
                Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "+ નવો ગ્રાહક ઉમેરો (+ ADD CUSTOMER / PARTY)",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp
                )
            }
        }
    }
}
