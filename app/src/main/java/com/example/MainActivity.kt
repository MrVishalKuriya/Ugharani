package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.clickable
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.automirrored.filled.Assignment
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudSync
import androidx.compose.material.icons.automirrored.filled.FactCheck
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.automirrored.filled.ReceiptLong
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.TextButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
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
import com.example.auth.AuthManager
import com.example.data.AppDatabase
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.repository.UgharaniRepository
import com.example.firebase.FirestoreManager
import com.example.ui.components.AddCustomerDialog
import com.example.ui.components.AddDueDialog
import com.example.ui.components.FirebaseSyncDialog
import com.example.ui.components.GoogleAuthModal
import com.example.ui.components.GoogleUserAvatar
import com.example.ui.components.HomeNotificationSheet
import com.example.ui.components.PaymentCheckDialog
import com.example.ui.components.SendReminderDialog
import com.example.ui.components.UpiQrDialog
import com.example.ui.screens.AnalyticsScreen
import com.example.ui.screens.BillingReportScreen
import com.example.ui.screens.CheckPaymentHubScreen
import com.example.ui.screens.CustomerDetailScreen
import com.example.ui.screens.CustomersScreen
import com.example.ui.screens.DuesScreen
import com.example.ui.screens.LoginScreen
import com.example.ui.screens.SettingsScreen
import com.example.ui.strings.LocaleStrings
import com.example.ui.theme.MyApplicationTheme
import com.example.viewmodel.UgharaniViewModel
import androidx.activity.compose.BackHandler

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.LightMode
import com.example.ui.theme.LocalIsDarkTheme
import com.example.ui.theme.LocalThemeController
import com.example.ui.theme.ThemeManager
import com.example.ui.theme.ThemeMode
import com.example.ui.theme.ThemeProvider

class MainActivity : ComponentActivity() {

    private val viewModel: UgharaniViewModel by viewModels {
        object : ViewModelProvider.Factory {
            @Suppress("UNCHECKED_CAST")
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                val db = AppDatabase.getDatabase(applicationContext)
                val firestoreManager = FirestoreManager(applicationContext)
                val repo = UgharaniRepository(
                    db.profileDao(),
                    db.customerDao(),
                    db.dueDao(),
                    db.paymentRecordDao(),
                    db.appPreferenceDao(),
                    firestoreManager
                )
                val authManager = AuthManager(applicationContext)
                val themeManager = ThemeManager(applicationContext, repo)
                return UgharaniViewModel(repo, authManager, themeManager) as T
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            ThemeProvider(viewModel = viewModel) {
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
    val currentUser by viewModel.currentUser.collectAsState()
    val selectedCustomerForDetail by viewModel.selectedCustomerForDetail.collectAsState()

    var selectedTab by remember { mutableIntStateOf(0) }
    var billingSubTab by remember { mutableIntStateOf(0) } // 0 = Khatabook Billing, 1 = Charts

    // Dialog States
    var selectedDueForQr by remember { mutableStateOf<DueEntity?>(null) }
    var selectedDueForReminder by remember { mutableStateOf<DueEntity?>(null) }
    var selectedDueForCheck by remember { mutableStateOf<DueEntity?>(null) }
    var showAddDueDialog by remember { mutableStateOf(false) }
    var customerForAddDue by remember { mutableStateOf<CustomerEntity?>(null) }
    var addDueInitialType by remember { mutableStateOf("GIVE") }
    var showAddCustomerDialog by remember { mutableStateOf(false) }
    var showFirebaseDialog by remember { mutableStateOf(false) }
    var showGoogleAuthModal by remember { mutableStateOf(false) }
    var showHomeNotificationSheet by remember { mutableStateOf(false) }

    var languageDropdownExpanded by remember { mutableStateOf(false) }

    val isSyncing by viewModel.isCloudSyncing.collectAsState()

    if (currentUser == null) {
        LoginScreen(
            viewModel = viewModel,
            onLoginSuccess = { /* Automatically navigates because currentUser updates */ }
        )
    } else if (selectedCustomerForDetail != null) {
        CustomerDetailScreen(
            customer = selectedCustomerForDetail!!,
            viewModel = viewModel,
            onBack = { viewModel.selectCustomerForDetail(null) },
            onOpenQr = { due -> selectedDueForQr = due },
            onSendReminder = { due -> selectedDueForReminder = due },
            onCheckPayment = { due -> selectedDueForCheck = due },
            onAddNewDueForCustomer = { cust ->
                customerForAddDue = cust
                addDueInitialType = "GIVE"
                showAddDueDialog = true
            }
        )
    } else {
        Scaffold(
            topBar = {
                CenterAlignedTopAppBar(
                    navigationIcon = {
                        IconButton(
                            onClick = { showGoogleAuthModal = true },
                            modifier = Modifier.size(48.dp)
                        ) {
                            GoogleUserAvatar(
                                photoUrl = currentUser?.photoUrl,
                                name = currentUser?.displayName ?: "Google",
                                size = 36.dp
                            )
                        }
                    },
                    title = {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.clickable { showGoogleAuthModal = true }
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .background(Color(0xFFE8F0FE), CircleShape)
                                    .border(1.dp, Color(0xFF8AB4F8), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "G",
                                    color = Color(0xFF1A73E8),
                                    fontWeight = FontWeight.Black,
                                    fontSize = 15.sp
                                )
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text(
                                    text = LocaleStrings.get("app_title", profile.language),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                // Subtle Google Auto-Login & Sync Status Badge
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        modifier = Modifier
                                            .size(6.dp)
                                            .background(
                                                if (isSyncing) Color(0xFF1A73E8) else Color(0xFF1E8E3E),
                                                CircleShape
                                            )
                                    )
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(
                                        text = if (isSyncing) "Google ક્લાઉડ સિંકિંગ..." else "Google સિંક (${currentUser?.email?.substringBefore("@") ?: "ઓટો"})",
                                        fontSize = 10.sp,
                                        color = if (isSyncing) Color(0xFF1A73E8) else Color(0xFF1E8E3E),
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 1
                                    )
                                }
                            }
                        }
                    },
                    actions = {
                        // Home Screen Notification Bell with Badge
                        val duesList by viewModel.dues.collectAsState()
                        val unreadCount = duesList.count { it.status == "pending" || it.status == "overdue" }
                        IconButton(onClick = { showHomeNotificationSheet = true }) {
                            BadgedBox(
                                badge = {
                                    if (unreadCount > 0) {
                                        Badge(containerColor = Color(0xFFD93025)) {
                                            Text(if (unreadCount > 9) "9+" else unreadCount.toString(), color = Color.White, fontSize = 9.sp)
                                        }
                                    }
                                }
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Notifications,
                                    contentDescription = "Notifications",
                                    tint = if (unreadCount > 0) Color(0xFFD93025) else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        // Switch Client / Google Account Button
                        IconButton(onClick = { showGoogleAuthModal = true }) {
                            Icon(
                                imageVector = Icons.Default.People,
                                contentDescription = "Switch Client Account",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        // Firebase Cloud Sync button
                        IconButton(onClick = { showFirebaseDialog = true }) {
                            Icon(
                                imageVector = Icons.Default.CloudSync,
                                contentDescription = "Firebase Cloud Sync",
                                tint = Color(0xFF1A73E8)
                            )
                        }

                        // Theme Toggle Button (Light / Dark)
                        val isDark = LocalIsDarkTheme.current
                        IconButton(onClick = { viewModel.toggleLightDark(isDark) }) {
                            Icon(
                                imageVector = if (isDark) Icons.Default.LightMode else Icons.Default.DarkMode,
                                contentDescription = if (isDark) "Switch to Light Mode" else "Switch to Dark Mode",
                                tint = if (isDark) Color(0xFFF9AB00) else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        // Language Switcher Button
                        Box {
                            IconButton(onClick = { languageDropdownExpanded = true }) {
                                Icon(
                                    Icons.Default.Language,
                                    contentDescription = "Language",
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant
                                )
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
                        containerColor = MaterialTheme.colorScheme.surface,
                        titleContentColor = MaterialTheme.colorScheme.onSurface,
                        navigationIconContentColor = MaterialTheme.colorScheme.onSurface,
                        actionIconContentColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
        },
        bottomBar = {
            NavigationBar(
                containerColor = androidx.compose.material3.MaterialTheme.colorScheme.surface,
                tonalElevation = 8.dp
            ) {
                // Tab 0: Customers / Parties (Khatabook Core)
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Icon(Icons.Default.People, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_customers", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        indicatorColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
                        unselectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant,
                        selectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        unselectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )

                // Tab 1: Dues Ledger
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Icon(Icons.AutoMirrored.Filled.Assignment, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_dues", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        indicatorColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
                        unselectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant,
                        selectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        unselectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )

                // Tab 2: Check Payment (with alert badge for failed or disputed transactions!)
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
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
                                Icon(Icons.AutoMirrored.Filled.FactCheck, contentDescription = null)
                            }
                        } else {
                            Icon(Icons.AutoMirrored.Filled.FactCheck, contentDescription = null)
                        }
                    },
                    label = { Text(LocaleStrings.get("tab_check_payment", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        indicatorColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
                        unselectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant,
                        selectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        unselectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )

                // Tab 3: Khatabook Billing & Reports
                NavigationBarItem(
                    selected = selectedTab == 3,
                    onClick = { selectedTab = 3 },
                    icon = { Icon(Icons.AutoMirrored.Filled.ReceiptLong, contentDescription = null) },
                    label = { Text("હિસાબ (Billing)", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        indicatorColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
                        unselectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant,
                        selectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        unselectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )

                // Tab 4: Settings
                NavigationBarItem(
                    selected = selectedTab == 4,
                    onClick = { selectedTab = 4 },
                    icon = { Icon(Icons.Default.Settings, contentDescription = null) },
                    label = { Text(LocaleStrings.get("tab_settings", profile.language), fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        indicatorColor = androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer,
                        unselectedIconColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant,
                        selectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.primary,
                        unselectedTextColor = androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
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
                0 -> CustomersScreen(
                    viewModel = viewModel,
                    onAddNewCustomer = { showAddCustomerDialog = true },
                    onCustomerClick = { customer -> viewModel.selectCustomerForDetail(customer) },
                    onOpenNotifications = { showHomeNotificationSheet = true }
                )
                1 -> DuesScreen(
                    viewModel = viewModel,
                    onOpenQr = { due -> selectedDueForQr = due },
                    onSendReminder = { due -> selectedDueForReminder = due },
                    onCheckPayment = { due -> selectedDueForCheck = due },
                    onAddNewDue = {
                        customerForAddDue = null
                        addDueInitialType = "GIVE"
                        showAddDueDialog = true
                    },
                    onCustomerClick = { customer -> viewModel.selectCustomerForDetail(customer) }
                )
                2 -> CheckPaymentHubScreen(
                    viewModel = viewModel,
                    onOpenQrForDue = { due -> selectedDueForQr = due }
                )
                3 -> {
                    Column(modifier = Modifier.fillMaxSize()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(androidx.compose.material3.MaterialTheme.colorScheme.surface)
                                .padding(horizontal = 16.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (billingSubTab == 0) androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer else androidx.compose.material3.MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { billingSubTab = 0 }
                            ) {
                                Box(modifier = Modifier.padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                                    Text(
                                        "માસિક/વાર્ષિક હિસાબ (Khatabook)",
                                        fontSize = 11.sp,
                                        fontWeight = if (billingSubTab == 0) FontWeight.Bold else FontWeight.Medium,
                                        color = if (billingSubTab == 0) androidx.compose.material3.MaterialTheme.colorScheme.onPrimaryContainer else androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (billingSubTab == 1) androidx.compose.material3.MaterialTheme.colorScheme.primaryContainer else androidx.compose.material3.MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { billingSubTab = 1 }
                            ) {
                                Box(modifier = Modifier.padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
                                    Text(
                                        "ગ્રાફ & ટ્રેન્ડ્સ (Analytics)",
                                        fontSize = 11.sp,
                                        fontWeight = if (billingSubTab == 1) FontWeight.Bold else FontWeight.Medium,
                                        color = if (billingSubTab == 1) androidx.compose.material3.MaterialTheme.colorScheme.onPrimaryContainer else androidx.compose.material3.MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }

                        if (billingSubTab == 0) {
                            BillingReportScreen(
                                viewModel = viewModel,
                                onCustomerClick = { customer -> viewModel.selectCustomerForDetail(customer) }
                            )
                        } else {
                            AnalyticsScreen(viewModel = viewModel)
                        }
                    }
                }
                4 -> SettingsScreen(
                    viewModel = viewModel
                )
            }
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
            initialCustomer = customerForAddDue,
            initialTransactionType = addDueInitialType,
            onDismiss = {
                showAddDueDialog = false
                customerForAddDue = null
            },
            onConfirm = { customerId, customerName, customerPhone, amount, dueDate, desc, txnType, billNo ->
                viewModel.addDue(
                    customerId = customerId,
                    name = customerName,
                    phone = customerPhone,
                    amount = amount,
                    dueDate = dueDate,
                    desc = desc,
                    transactionType = txnType,
                    billNumber = billNo
                )
                showAddDueDialog = false
                customerForAddDue = null
            }
        )
    }

    if (showAddCustomerDialog) {
        AddCustomerDialog(
            existingCustomers = customers,
            onDismiss = { showAddCustomerDialog = false },
            onSelectExistingCustomer = { existing ->
                viewModel.selectCustomerForDetail(existing)
                showAddCustomerDialog = false
            },
            onConfirm = { name, phone, notes, address ->
                viewModel.addCustomer(name, phone, notes, address)
                showAddCustomerDialog = false
            }
        )
    }

    if (showFirebaseDialog) {
        val dues by viewModel.dues.collectAsState()
        val payments by viewModel.payments.collectAsState()
        FirebaseSyncDialog(
            profile = profile,
            customers = customers,
            dues = dues,
            payments = payments,
            onSyncNow = { viewModel.syncDataWithFirebase() },
            onDismiss = { showFirebaseDialog = false }
        )
    }

    if (showGoogleAuthModal) {
        GoogleAuthModal(
            viewModel = viewModel,
            onDismiss = { showGoogleAuthModal = false }
        )
    }

    if (showHomeNotificationSheet) {
        val duesList by viewModel.dues.collectAsState()
        val summary by viewModel.khatabookSummary.collectAsState()
        HomeNotificationSheet(
            currentUser = currentUser,
            summary = summary,
            dues = duesList,
            onDismiss = { showHomeNotificationSheet = false },
            onSelectDue = { due ->
                val customer = customers.find { it.id == due.customerId }
                if (customer != null) {
                    viewModel.selectCustomerForDetail(customer)
                }
            }
        )
    }
}
