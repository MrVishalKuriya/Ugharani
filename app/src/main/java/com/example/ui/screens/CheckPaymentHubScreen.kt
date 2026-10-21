package com.example.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Error
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.HourglassTop
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.QrCodeScanner
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FloatingActionButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.ui.platform.testTag
import com.example.ui.components.QrScannerModal
import com.example.ui.components.PaymentVerificationModal
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.ui.components.QrCodeView
import com.example.ui.strings.LocaleStrings
import com.example.upi.FailedReason
import com.example.upi.PaymentVerificationStatus
import com.example.upi.QrSecurityStatus
import com.example.upi.UpiManager
import com.example.viewmodel.UgharaniViewModel
import java.net.URLEncoder
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun CheckPaymentHubScreen(
    viewModel: UgharaniViewModel,
    onOpenQrForDue: (DueEntity) -> Unit
) {
    val context = LocalContext.current
    val profile by viewModel.profile.collectAsState()
    val dues by viewModel.dues.collectAsState()
    val payments by viewModel.payments.collectAsState()

    val searchedUtr by viewModel.searchedUtr.collectAsState()
    val utrLookupResult by viewModel.utrLookupResult.collectAsState()
    val utrNotFound by viewModel.utrNotFound.collectAsState()

    val qrInputString by viewModel.qrInputString.collectAsState()
    val validationResult by viewModel.validationResult.collectAsState()

    var selectedSubTab by remember { mutableIntStateOf(0) }
    val tabs = listOf(
        "12-Digit UTR તપાસ" to "UTR Lookup",
        "નિષ્ફળ વ્યવહાર" to "Failed Txns",
        "QR કોડ ડાયગ્નોસ્ટિક" to "QR Lab"
    )

    var showQrScannerModal by remember { mutableStateOf(false) }
    var scannedQrForVerification by remember { mutableStateOf<String?>(null) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
        ) {
            // Hub Banner Header
            Surface(
                color = MaterialTheme.colorScheme.surfaceVariant,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .background(MaterialTheme.colorScheme.primaryContainer, CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Shield,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = LocaleStrings.get("qr_check_title", profile.language),
                                color = MaterialTheme.colorScheme.onSurface,
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp
                            )
                            Text(
                                text = "NPCI સ્ટાન્ડર્ડ QR & બેંક સેટલમેન્ટ વેરિફિકેશન",
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                fontSize = 12.sp
                            )
                        }
                    }
                }
            }

            // Sub Tabs
            ScrollableTabRow(
                selectedTabIndex = selectedSubTab,
                containerColor = MaterialTheme.colorScheme.surface,
                contentColor = MaterialTheme.colorScheme.primary,
                edgePadding = 12.dp
            ) {
                tabs.forEachIndexed { index, (titleGu, _) ->
                    Tab(
                        selected = selectedSubTab == index,
                        onClick = { selectedSubTab = index },
                        text = {
                            Text(
                                text = titleGu,
                                fontWeight = if (selectedSubTab == index) FontWeight.Bold else FontWeight.Medium,
                                fontSize = 13.sp
                            )
                        }
                    )
                }
            }

            when (selectedSubTab) {
                0 -> UtrLookupSection(
                    searchedUtr = searchedUtr,
                    onUtrChanged = { viewModel.updateSearchedUtr(it) },
                    onSearch = { viewModel.lookupUtr(searchedUtr) },
                    lookupResult = utrLookupResult,
                    notFound = utrNotFound,
                    profile = profile,
                    onUpdateStatus = { record, newStatus, notes ->
                        viewModel.updatePaymentVerificationStatus(record, newStatus, notes)
                    },
                    recentPayments = payments
                )
                1 -> FailedTransactionsSection(
                    dues = dues.filter { it.status == "failed_retrying" || it.status == "disputed" },
                    payments = payments.filter {
                        it.verificationStatus == PaymentVerificationStatus.FAILED_BOUNCED.name ||
                                it.verificationStatus == PaymentVerificationStatus.CLAIMED_UNCONFIRMED.name
                    },
                    profile = profile,
                    onRetry = { due -> onOpenQrForDue(due) }
                )
                2 -> QrLabSection(
                    qrInput = qrInputString,
                    onInputChange = { viewModel.updateQrInputString(it) },
                    onValidate = { viewModel.validateQrString(qrInputString) },
                    validationResult = validationResult,
                    profile = profile,
                    onSampleValid = { viewModel.testWithSampleValidQr() },
                    onSampleTampered = { viewModel.testWithSampleTamperedQr() },
                    onSampleCorrupted = { viewModel.testWithSampleCorruptedQr() },
                    onLaunchScanner = { showQrScannerModal = true }
                )
            }
        }

        // Clean Floating Action Button consistent with Google Material 3 Design
        ExtendedFloatingActionButton(
            onClick = { showQrScannerModal = true },
            containerColor = GoogleBlue,
            contentColor = Color.White,
            shape = RoundedCornerShape(16.dp),
            elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 6.dp),
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(20.dp)
                .testTag("scan_payment_qr_fab")
        ) {
            Icon(
                imageVector = Icons.Default.QrCodeScanner,
                contentDescription = "Scan Payment QR",
                modifier = Modifier.size(22.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "QR સ્કેન કરો (Scan QR)",
                fontWeight = FontWeight.Bold,
                fontSize = 13.sp
            )
        }

        // QR Code Scanner Modal (Live CameraX + Photo Picker)
        if (showQrScannerModal) {
            QrScannerModal(
                onDismiss = { showQrScannerModal = false },
                onQrScanned = { rawQr ->
                    showQrScannerModal = false
                    scannedQrForVerification = rawQr
                }
            )
        }

        // Payment Verification Modal (decodes payment, checks tampering, records payment in khata)
        if (scannedQrForVerification != null) {
            PaymentVerificationModal(
                scannedQrString = scannedQrForVerification!!,
                viewModel = viewModel,
                onDismiss = { scannedQrForVerification = null },
                onPaymentVerifiedAndRecorded = {
                    scannedQrForVerification = null
                }
            )
        }
    }
}

@Composable
private fun UtrLookupSection(
    searchedUtr: String,
    onUtrChanged: (String) -> Unit,
    onSearch: () -> Unit,
    lookupResult: PaymentRecordEntity?,
    notFound: Boolean,
    profile: com.example.data.entities.ProfileEntity,
    onUpdateStatus: (PaymentRecordEntity, PaymentVerificationStatus, String) -> Unit,
    recentPayments: List<PaymentRecordEntity>
) {
    val context = LocalContext.current
    var notesInput by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "12-અંકનો બેંક UTR / RRN તપાસો",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "ગ્રાહક કહે 'પૈસા કપાઈ ગયા'? ગૂગલ પે / ફોનપેનો 12 અંકનો UTR દાખલ કરી ચકાસો.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = searchedUtr,
                            onValueChange = onUtrChanged,
                            placeholder = { Text("12-અંકનો UTR (દા.ત. 426819283741)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(12.dp),
                            singleLine = true
                        )

                        Button(
                            onClick = onSearch,
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E3A8A)),
                            modifier = Modifier.height(52.dp)
                        ) {
                            Icon(Icons.Default.Search, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("ચકાસો", fontWeight = FontWeight.Bold)
                        }
                    }

                    if (notFound) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Surface(
                            color = Color(0xFFFEF2F2),
                            shape = RoundedCornerShape(8.dp),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFECACA))
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Error, contentDescription = null, tint = Color(0xFFEF4444), modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "આ UTR ($searchedUtr) હજુ અમારા ચોપડે મળેલ નથી. ગ્રાહક પાસેથી બેંક ડેબિટ સ્ક્રીનશોટ મંગાવો.",
                                    fontSize = 12.sp,
                                    color = Color(0xFF991B1B)
                                )
                            }
                        }
                    }
                }
            }
        }

        // If lookup matched
        if (lookupResult != null) {
            item {
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = androidx.compose.foundation.BorderStroke(1.5.dp, MaterialTheme.colorScheme.primary),
                    elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "મળેલ ટ્રાન્ઝેક્શન વિગત",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            PaymentStatusBadge(lookupResult.verificationStatus)
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        DetailRow("ગ્રાહકનું નામ:", lookupResult.customerName)
                        DetailRow("રકમ:", "₹${String.format(Locale.US, "%,.2f", lookupResult.amountInRupees)}")
                        DetailRow("UTR નંબર:", lookupResult.utrNumber ?: "N/A")
                        DetailRow("ચુકવણી પદ્ધતિ:", lookupResult.method)
                        DetailRow("તારીખ:", SimpleDateFormat("dd MMM yyyy, hh:mm a", Locale.getDefault()).format(Date(lookupResult.createdAt)))

                        if (lookupResult.notes.isNotBlank()) {
                            DetailRow("નોંધ:", lookupResult.notes)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        Text(
                            text = "સ્થિતિ બદલો અથવા પુષ્ટિ કરો:",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(8.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = {
                                    onUpdateStatus(
                                        lookupResult,
                                        PaymentVerificationStatus.VERIFIED_RECEIVED,
                                        "બેંક સ્ટેટમેન્ટમાં ક્રેડિટ કન્ફર્મ થયેલ છે."
                                    )
                                    Toast.makeText(context, "જમા વેરિફાઇ થઈ ગયું!", Toast.LENGTH_SHORT).show()
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF10B981)),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("જમા સ્વીકારો", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }

                            OutlinedButton(
                                onClick = {
                                    onUpdateStatus(
                                        lookupResult,
                                        PaymentVerificationStatus.CLAIMED_UNCONFIRMED,
                                        "ગ્રાહકે UTR આપ્યો પરંતુ ખાતામાં જમા નથી."
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.Warning, contentDescription = null, tint = Color(0xFFF59E0B), modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("વણચકાસાયેલ", fontSize = 12.sp)
                            }
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        // Send WhatsApp confirmation
                        OutlinedButton(
                            onClick = {
                                val currentStatus = PaymentVerificationStatus.valueOf(lookupResult.verificationStatus)
                                val msg = UpiManager.generateUtrCheckMessage(
                                    customerName = lookupResult.customerName,
                                    businessName = profile.businessName,
                                    amount = lookupResult.amountInRupees,
                                    utrNumber = lookupResult.utrNumber ?: "N/A",
                                    status = currentStatus,
                                    language = profile.language
                                )
                                val url = "https://api.whatsapp.com/send?text=${URLEncoder.encode(msg, "UTF-8")}"
                                try {
                                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                                } catch (e: Exception) {
                                    Toast.makeText(context, "Cannot launch WhatsApp", Toast.LENGTH_SHORT).show()
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null, tint = Color(0xFF25D366), modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("ગ્રાહકને વોટ્સએપ પર વેરિફિકેશન સ્ટેટસ મોકલો", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Recent UTRs list for quick selection
        item {
            Text(
                text = "તાજેતરના UTR વ્યવહારો (Recent UTR Logs):",
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                color = Color(0xFF334155),
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        items(recentPayments) { payment ->
            PaymentRecordCard(
                payment = payment,
                onSelectUtr = { utr ->
                    onUtrChanged(utr)
                    onSearch()
                }
            )
        }
    }
}

@Composable
private fun FailedTransactionsSection(
    dues: List<DueEntity>,
    payments: List<PaymentRecordEntity>,
    profile: com.example.data.entities.ProfileEntity,
    onRetry: (DueEntity) -> Unit
) {
    val context = LocalContext.current

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFBEB)),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFDE68A))
            ) {
                Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Warning, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(24.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "નિષ્ફળ ચુકવણીઓનું તાત્કાલિક નિવારણ",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = Color(0xFF92400E)
                        )
                        Text(
                            text = "બેંક સર્વર ટાઈમઆઉટ કે ખોટા PIN કારણે અટકેલા વ્યવહારો માટે નવો QR આપો અથવા ગ્રાહકને લિંક મોકલો.",
                            fontSize = 11.sp,
                            color = Color(0xFFB45309)
                        )
                    }
                }
            }
        }

        if (dues.isEmpty()) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(40.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF10B981), modifier = Modifier.size(48.dp))
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "કોઈ નિષ્ફળ કે અટકેલા વ્યવહાર નથી!",
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF334155),
                            fontSize = 14.sp
                        )
                    }
                }
            }
        } else {
            items(dues) { due ->
                Card(
                    shape = RoundedCornerShape(14.dp),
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
                                text = due.customerName,
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "₹${String.format(Locale.US, "%,.2f", due.amountInRupees)}",
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 16.sp,
                                color = Color(0xFFEF4444)
                            )
                        }

                        Text(
                            text = "${due.description} • Ref: ${due.transactionRef}",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = { onRetry(due) },
                                shape = RoundedCornerShape(10.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E3A8A)),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.Replay, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("નવો QR આપો", fontSize = 12.sp)
                            }

                            OutlinedButton(
                                onClick = {
                                    val retryMsg = "નમસ્તે ${due.customerName},\n${profile.businessName} ના ₹${String.format(Locale.US, "%.2f", due.amountInRupees)} નો અગાઉનો વ્યવહાર નિષ્ફળ રહ્યો હતો. કૃપા કરીને આ નવી લિંકથી ફરી ચૂકવણી કરો:\nupi://pay?pa=${profile.upiId}&pn=${URLEncoder.encode(profile.businessName, "UTF-8")}&am=${due.amountInRupees}&cu=INR\nઆભાર!"
                                    val cleanPhone = due.customerPhone.replace("+", "").replace(" ", "").trim()
                                    val url = "https://api.whatsapp.com/send?phone=$cleanPhone&text=${URLEncoder.encode(retryMsg, "UTF-8")}"
                                    try {
                                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                                    } catch (e: Exception) {
                                        Toast.makeText(context, "Cannot open WhatsApp", Toast.LENGTH_SHORT).show()
                                    }
                                },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null, tint = Color(0xFF25D366), modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("વોટ્સએપ લિંક", fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun QrLabSection(
    qrInput: String,
    onInputChange: (String) -> Unit,
    onValidate: () -> Unit,
    validationResult: com.example.upi.UpiValidationResult?,
    profile: com.example.data.entities.ProfileEntity,
    onSampleValid: () -> Unit,
    onSampleTampered: () -> Unit,
    onSampleCorrupted: () -> Unit,
    onLaunchScanner: () -> Unit = {}
) {
    val context = LocalContext.current

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "UPI QR કોડ વેરિફિકેશન લેબ (QR Diagnostics)",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Text(
                        text = "ચેક કરો કે તમારો QR કોડ NPCI સ્ટાન્ડર્ડ મુજબ માન્ય છે કે નહીં, અને કોઈએ સ્ટીકર છેડછાડ કરી નથી.",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = qrInput,
                        onValueChange = onInputChange,
                        placeholder = { Text("upi://pay?pa=... લિંક પેસ્ટ કરો...") },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        minLines = 2,
                        maxLines = 4
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = onLaunchScanner,
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                            modifier = Modifier.weight(1.2f)
                        ) {
                            Icon(Icons.Default.QrCodeScanner, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("કેમેરા સ્કેન", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }

                        Button(
                            onClick = onValidate,
                            shape = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("ચકાસો", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        }

                        OutlinedButton(
                            onClick = {
                                val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                val clip = clipboard.primaryClip
                                if (clip != null && clip.itemCount > 0) {
                                    val text = clip.getItemAt(0).text.toString()
                                    onInputChange(text)
                                    Toast.makeText(context, "Pasted from Clipboard", Toast.LENGTH_SHORT).show()
                                }
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Paste", fontSize = 12.sp)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Preset Test Buttons
                    Text(
                        text = "ટેસ્ટિંગ માટે નમૂના (Quick Testing Presets):",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF64748B)
                    )
                    Spacer(modifier = Modifier.height(6.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFECFDF5),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFA7F3D0)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onSampleValid() }
                        ) {
                            Text(
                                text = "માન્ય QR ✅",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium,
                                color = Color(0xFF065F46),
                                modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFFEF2F2),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFECACA)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onSampleTampered() }
                        ) {
                            Text(
                                text = "છેડછાડ QR ⚠️",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium,
                                color = Color(0xFF991B1B),
                                modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Color(0xFFF1F5F9),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFCBD5E1)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onSampleCorrupted() }
                        ) {
                            Text(
                                text = "ખરાબ QR ❌",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium,
                                color = Color(0xFF334155),
                                modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }
                    }
                }
            }
        }

        // Diagnostic Results Display
        if (validationResult != null) {
            item {
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    border = androidx.compose.foundation.BorderStroke(
                        1.5.dp,
                        if (validationResult.isValid) Color(0xFF10B981) else Color(0xFFEF4444)
                    )
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = if (validationResult.isValid) Icons.Default.CheckCircle else Icons.Default.Error,
                                contentDescription = null,
                                tint = if (validationResult.isValid) Color(0xFF10B981) else Color(0xFFEF4444),
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = if (validationResult.isValid) "માન્ય NPCI UPI QR કોડ" else "અમાન્ય અથવા શંકાસ્પદ QR",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    color = if (validationResult.isValid) Color(0xFF065F46) else Color(0xFF991B1B)
                                )
                                Text(
                                    text = "Security: ${validationResult.securityStatus.name}",
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B)
                                )
                            }
                        }

                        // Tamper alert if VPA mismatch
                        if (validationResult.securityStatus == QrSecurityStatus.VPA_MISMATCH_TAMPERED) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Color(0xFFFEF2F2),
                                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFEF4444))
                            ) {
                                Column(modifier = Modifier.padding(10.dp)) {
                                    Text(
                                        text = "🚨 ફ્રોડ / સ્ટીકર છેડછાડ ચેતવણી!",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        color = Color(0xFF991B1B)
                                    )
                                    Text(
                                        text = "આ QR કોડમાં રહેલ UPI ID તમારી દુકાનના રજિસ્ટર્ડ UPI (${profile.upiId}) સાથે મેળ ખાતું નથી! ગ્રાહકના પૈસા અન્ય વ્યક્તિના ખાતામાં જઈ શકે છે.",
                                        fontSize = 11.sp,
                                        color = Color(0xFFB91C1C)
                                    )
                                }
                            }
                        }

                        // Errors list
                        if (validationResult.errors.isNotEmpty()) {
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = "ખામીઓ (Errors Found):",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFEF4444)
                            )
                            validationResult.errors.forEach { err ->
                                Text("• $err", fontSize = 11.sp, color = Color(0xFF991B1B))
                            }
                        }

                        // Warnings list
                        if (validationResult.warnings.isNotEmpty()) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "ચેતવણીઓ (Warnings):",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFD97706)
                            )
                            validationResult.warnings.forEach { warn ->
                                Text("• $warn", fontSize = 11.sp, color = Color(0xFF92400E))
                            }
                        }

                        // Parsed fields
                        val data = validationResult.parsedData
                        if (data != null) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = "પાર્સ કરેલ પેમેન્ટ ડેટા:",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            DetailRow("Payee VPA (pa):", data.payeeVpa)
                            DetailRow("Payee Name (pn):", data.payeeName)
                            DetailRow("Amount (am):", "₹${String.format(Locale.US, "%.2f", data.amount)}")
                            DetailRow("Currency (cu):", data.currency)
                            DetailRow("Note (tn):", data.transactionNote.ifBlank { "None" })
                            DetailRow("Txn Ref (tr):", data.transactionRef.ifBlank { "None" })
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PaymentStatusBadge(statusStr: String) {
    val status = try { PaymentVerificationStatus.valueOf(statusStr) } catch (e: Exception) { PaymentVerificationStatus.PENDING_SETTLEMENT }
    val (color, label) = when (status) {
        PaymentVerificationStatus.VERIFIED_RECEIVED -> Color(0xFF10B981) to "જમા (Verified)"
        PaymentVerificationStatus.PENDING_SETTLEMENT -> Color(0xFFF59E0B) to "સેટલમેન્ટ T+1"
        PaymentVerificationStatus.CLAIMED_UNCONFIRMED -> Color(0xFFD97706) to "ગ્રાહકનો દાવો"
        PaymentVerificationStatus.FAILED_BOUNCED -> Color(0xFFEF4444) to "નિષ્ફળ (Bounced)"
        PaymentVerificationStatus.AUTO_REVERSED -> Color(0xFF6B7280) to "ઓટો-રિવર્સ"
        PaymentVerificationStatus.DISPUTED -> Color(0xFFDC2626) to "વિવાદિત"
    }

    Surface(
        shape = RoundedCornerShape(8.dp),
        color = color.copy(alpha = 0.12f),
        border = androidx.compose.foundation.BorderStroke(1.dp, color.copy(alpha = 0.4f))
    ) {
        Text(
            text = label,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = color,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
        )
    }
}

@Composable
private fun PaymentRecordCard(
    payment: PaymentRecordEntity,
    onSelectUtr: (String) -> Unit
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surface,
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .padding(12.dp)
                .clickable { payment.utrNumber?.let { onSelectUtr(it) } },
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
                    text = "UTR: ${payment.utrNumber ?: "N/A"}",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = payment.notes.ifBlank { "No extra notes" },
                    fontSize = 10.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = "₹${String.format(Locale.US, "%,.2f", payment.amountInRupees)}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(4.dp))
                PaymentStatusBadge(payment.verificationStatus)
            }
        }
    }
}

@Composable
private fun DetailRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(text = label, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(text = value, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurface)
    }
}
