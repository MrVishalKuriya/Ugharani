package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudSync
import androidx.compose.material.icons.filled.FactCheck
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.example.data.AppDatabase
import com.example.data.entities.DueEntity
import com.example.data.repository.UgharaniRepository
import com.example.ui.components.AddCustomerDialog
import com.example.ui.components.AddDueDialog
import com.example.ui.components.PaymentCheckDialog
import com.example.ui.components.SendReminderDialog
import com.example.ui.components.SupabaseSyncDialog
import com.example.ui.components.UpiQrDialog
import com.example.ui.screens.AnalyticsScreen
import com.example.ui.screens.CheckPaymentHubScreen
import com.example.ui.screens.CustomersScreen
import com.example.ui.screens.DuesScreen
import com.example.ui.screens.SettingsScreen
import com.example.ui.strings.LocaleStrings
import com.example.ui.theme.MyApplicationTheme
import com.example.viewmodel.UgharaniViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: UgharaniViewModel by viewModels {
        object : ViewModelProvider.Factory {
            @Suppress("UNCHECKED_CAST")
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                val db = AppDatabase.getDatabase(applicationContext)
                val repo = UgharaniRepository(
                    db.profileDao(),
                    db.customerDao(),
                    db.dueDao(),
                    db.paymentRecordDao()
                )
                return UgharaniViewModel(repo) as T
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                UgharaniApp(viewModel = viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun UgharaniApp(viewModel: UgharaniViewModel) {
    val profile by viewModel.profile.collectAsState()
    val metrics by viewModel.metrics.collectAsState()
    val customers by viewModel.customers.collectAsState()

    var selectedTab by remember { mutableIntStateOf(0) }

    // Dialog States
    var selectedDueForQr by remember { mutableStateOf<DueEntity?>(null) }
    var selectedDueForReminder by remember { mutableStateOf<DueEntity?>(null) }
    var selectedDueForCheck by remember { mutableStateOf<DueEntity?>(null) }
    var showAddDueDialog by remember { mutableStateOf(false) }
    var showAddCustomerDialog by remember { mutableStateOf(false) }
    var showSupabaseDialog by remember { mutableStateOf(false) }

    var languageDropdownExpanded by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            CenterAlignedTopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .background(Color(0xFF38BDF8), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "₹",
                                color = Color(0xFF0F172A),
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text(
                                text = LocaleStrings.get("app_title", profile.language),
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                color = Color.White
                            )
                            Text(
                                text = profile.businessName,
                                fontSize = 11.sp,
                                color = Color(0xFF94A3B8),
                                maxLines = 1
                            )
                        }
                    }
                },
                actions = {
                    // Supabase Cloud Sync button
                    IconButton(onClick = { showSupabaseDialog = true }) {
                        Icon(
                            imageVector = Icons.Default.CloudSync,
                            contentDescription = "Supabase Cloud Sync",
                            tint = Color(0xFF38BDF8)
                        )
                    }

                    // Language Switcher Button
                    Box {
                        IconButton(onClick = { languageDropdownExpanded = true }) {
                            Icon(Icons.Default.Language, contentDescription = "Language", tint = Color.White)
                        }
                        DropdownMenu(
                            expanded = languageDropdownExpanded,
                            onDismissRequest = { languageDropdownExpanded = false }
                        ) {
                            DropdownMenuItem(
                                text = { Text("ગુજરાતી (GU)") },
                                onClick = {
                                    viewModel.setLanguage("gu")
                                    languageDropdownExpanded = false
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("हिंदी (HI)") },
                                onClick = {
                                    viewModel.setLanguage("hi")
                                    languageDropdownExpanded = false
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("English (EN)") },
                                onClick = {
                                    viewModel.setLanguage("en")
                                    languageDropdownExpanded = false
                                }
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                    containerColor = Color(0xFF0F172A)
                )
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = Color.White,
                tonalElevation = 8.dp
            ) {
                // Tab 0: Dues Ledger
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Default.Assignment, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_dues", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF1E3A8A),
                        indicatorColor = Color(0xFFEFF6FF)
                    )
                )

                // Tab 1: Check Payment (with alert badge for failed or disputed transactions!)
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = {
                        if (metrics.failedOrDisputedCount > 0) {
                            BadgedBox(
                                badge = {
                                    Badge(
                                        containerColor = Color(0xFFEF4444),
                                        contentColor = Color.White
                                    ) {
                                        Text("${metrics.failedOrDisputedCount}")
                                    }
                                }
                            ) {
                                Icon(Icons.Default.FactCheck, contentDescription = null)
                            }
                        } else {
                            Icon(Icons.Default.FactCheck, contentDescription = null)
                        }
                    },
                    label = { Text(LocaleStrings.get("tab_check_payment", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF1E3A8A),
                        indicatorColor = Color(0xFFEFF6FF)
                    )
                )

                // Tab 2: Customers
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Icon(Icons.Default.People, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_customers", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF1E3A8A),
                        indicatorColor = Color(0xFFEFF6FF)
                    )
                )

                // Tab 3: Trends & Analytics
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.Default.Analytics, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_analytics", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF1E3A8A),
                        indicatorColor = Color(0xFFEFF6FF)
                    )
                )

                // Tab 4: Settings
                NavigationBarItem(
                    selected = selectedTab == 4,
                    onClick = { selectedTab = 4 },
                    icon = { Icon(Icons.Default.Settings, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_settings", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = Color(0xFF1E3A8A),
                        indicatorColor = Color(0xFFEFF6FF)
                    )
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (selectedTab) {
                0 -> DuesScreen(
                    viewModel = viewModel,
                    onOpenQr = { due -> selectedDueForQr = due },
                    onSendReminder = { due -> selectedDueForReminder = due },
                    onCheckPayment = { due -> selectedDueForCheck = due },
                    onAddNewDue = { showAddDueDialog = true }
                )
                1 -> CheckPaymentHubScreen(
                    viewModel = viewModel,
                    onOpenQrForDue = { due -> selectedDueForQr = due }
                )
                2 -> CustomersScreen(
                    viewModel = viewModel,
                    onAddNewCustomer = { showAddCustomerDialog = true }
                )
                3 -> AnalyticsScreen(
                    viewModel = viewModel
                )
                4 -> SettingsScreen(
                    viewModel = viewModel
                )
            }
        }
    }

    // Modal Dialogs
    selectedDueForQr?.let { due ->
        UpiQrDialog(
            due = due,
            profile = profile,
            language = profile.language,
            onDismiss = { selectedDueForQr = null },
            onCheckPaymentReceived = { d ->
                selectedDueForQr = null
                selectedDueForCheck = d
            }
        )
    }

    selectedDueForReminder?.let { due ->
        SendReminderDialog(
            due = due,
            profile = profile,
            language = profile.language,
            onDismiss = { selectedDueForReminder = null }
        )
    }

    selectedDueForCheck?.let { due ->
        PaymentCheckDialog(
            due = due,
            profile = profile,
            language = profile.language,
            onDismiss = { selectedDueForCheck = null },
            onConfirm = { status, utr, failedReason, notes ->
                viewModel.recordPaymentReceived(
                    due = due,
                    customerId = due.customerId,
                    customerName = due.customerName,
                    amount = due.amountInRupees,
                    method = "UPI_QR",
                    utrNumber = utr.ifBlank { null },
                    status = status,
                    failedReason = failedReason,
                    notes = notes
                )
                selectedDueForCheck = null
            }
        )
    }

    if (showAddDueDialog) {
        AddDueDialog(
            customers = customers,
            onDismiss = { showAddDueDialog = false },
            onConfirm = { customerId, customerName, customerPhone, amount, dueDate, desc ->
                viewModel.addDue(customerId, customerName, customerPhone, amount, dueDate, desc)
                showAddDueDialog = false
            }
        )
    }

    if (showAddCustomerDialog) {
        AddCustomerDialog(
            onDismiss = { showAddCustomerDialog = false },
            onConfirm = { name, phone, notes ->
                viewModel.addCustomer(name, phone, notes)
                showAddCustomerDialog = false
            }
        )
    }

    if (showSupabaseDialog) {
        val dues by viewModel.dues.collectAsState()
        val payments by viewModel.payments.collectAsState()
        SupabaseSyncDialog(
            profile = profile,
            customers = customers,
            dues = dues,
            payments = payments,
            onDismiss = { showSupabaseDialog = false }
        )
    }
}
