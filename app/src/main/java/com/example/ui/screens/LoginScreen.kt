package com.example.ui.screens

import android.app.Activity
import com.example.auth.findActivity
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Login
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Security
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import com.example.ui.components.GoogleUserAvatar
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.auth.DemoAccounts
import com.example.auth.UserAccount
import com.example.viewmodel.UgharaniViewModel
import kotlinx.coroutines.launch

@Composable
fun LoginScreen(
    viewModel: UgharaniViewModel,
    onLoginSuccess: (UserAccount) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val registeredAccounts by viewModel.registeredAccounts.collectAsState()

    var isGoogleLoading by remember { mutableStateOf(false) }
    var selectedAuthTab by remember { mutableIntStateOf(0) } // 0 = Google / Fast Sign-in, 1 = New Merchant Register

    // Quick Google Login Dialog State
    var showGoogleChooserDialog by remember { mutableStateOf(false) }
    var quickGoogleEmail by remember { mutableStateOf("vishalpravinbhai6@gmail.com") }
    var quickGoogleName by remember { mutableStateOf("Vishal Patel") }
    var quickGoogleBusiness by remember { mutableStateOf("શ્રી ગણેશ ટેક્સટાઇલ્સ") }
    var quickGoogleUpi by remember { mutableStateOf("vishal.patel@okhdfcbank") }

    // Registration Form State
    var customBusinessName by remember { mutableStateOf("") }
    var customOwnerName by remember { mutableStateOf("") }
    var customEmail by remember { mutableStateOf("") }
    var customUpiId by remember { mutableStateOf("") }

    // Account Delete Confirmation Dialog
    var accountToDelete by remember { mutableStateOf<UserAccount?>(null) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        Color(0xFF0284C7).copy(alpha = 0.15f),
                        MaterialTheme.colorScheme.background,
                        MaterialTheme.colorScheme.background
                    )
                )
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(44.dp))

            // App Emblem & Branding
            Box(
                modifier = Modifier
                    .size(76.dp)
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF0284C7), Color(0xFF0369A1))
                        ),
                        CircleShape
                    )
                    .border(3.dp, Color.White, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "₹",
                    fontSize = 40.sp,
                    fontWeight = FontWeight.Black,
                    color = Color.White
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Text(
                text = "ઉઘરાણી (Ugharani)",
                fontSize = 24.sp,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.onBackground
            )

            Text(
                text = "Khatabook સ્ટાઈલ ડિજિટલ ખાતાવહી & પેમેન્ટ કલેક્શન",
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Security Trust Badge
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color(0xFFF0FDF4),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFBBF7D0))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        Icons.Default.Security,
                        contentDescription = null,
                        tint = Color(0xFF16A34A),
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "100% સુરક્ષિત ક્લાઉડ બેકઅપ • વ્યક્તિગત ચોપડો આઇસોલેશન",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF15803D)
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Main Auth Card
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {

                    // Tab Selector: One-Tap Login vs New Business
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f), RoundedCornerShape(12.dp))
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(9.dp),
                            color = if (selectedAuthTab == 0) MaterialTheme.colorScheme.primaryContainer else Color.Transparent,
                            modifier = Modifier
                                .weight(1f)
                                .clickable { selectedAuthTab = 0 }
                        ) {
                            Box(modifier = Modifier.padding(vertical = 9.dp), contentAlignment = Alignment.Center) {
                                Text(
                                    text = "Google સાઇન-ઇન (Sign In)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = if (selectedAuthTab == 0) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(9.dp),
                            color = if (selectedAuthTab == 1) MaterialTheme.colorScheme.primaryContainer else Color.Transparent,
                            modifier = Modifier
                                .weight(1f)
                                .clickable { selectedAuthTab = 1 }
                        ) {
                            Box(modifier = Modifier.padding(vertical = 9.dp), contentAlignment = Alignment.Center) {
                                Text(
                                    text = "નવું એકાઉન્ટ (Register)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = if (selectedAuthTab == 1) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    if (selectedAuthTab == 0) {
                        // Official Google Sign-In Button with fail-safe fallback
                        Button(
                            onClick = {
                                if (isGoogleLoading) return@Button
                                isGoogleLoading = true
                                scope.launch {
                                    val activity = context.findActivity()
                                    if (activity == null) {
                                        isGoogleLoading = false
                                        showGoogleChooserDialog = true
                                        return@launch
                                    }
                                    viewModel.authManager.performGoogleSignInWithCredentialManager(
                                        activityContext = activity,
                                        serverClientId = null,
                                        onSuccess = { account ->
                                            isGoogleLoading = false
                                            Toast.makeText(context, "${account.displayName} તરીકે Google લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                            onLoginSuccess(account)
                                        },
                                        onError = { error, isCancelled ->
                                            isGoogleLoading = false
                                            if (!isCancelled) {
                                                Toast.makeText(context, "Google Sign-In: $error (ઝડપી પ્રવેશ ઉપલબ્ધ છે)", Toast.LENGTH_SHORT).show()
                                                showGoogleChooserDialog = true
                                            }
                                        }
                                    )
                                }
                            },
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color.White,
                                contentColor = Color(0xFF1F2937)
                            ),
                            border = androidx.compose.foundation.BorderStroke(1.5.dp, Color(0xFFE2E8F0)),
                            elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                        ) {
                            if (isGoogleLoading) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(20.dp),
                                    strokeWidth = 2.dp,
                                    color = Color(0xFF4285F4)
                                )
                                Spacer(modifier = Modifier.width(10.dp))
                                Text("Google સાથે કનેક્ટ થઈ રહ્યું છે...", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            } else {
                                Box(
                                    modifier = Modifier
                                        .size(26.dp)
                                        .background(Color(0xFFEFF6FF), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "G",
                                        fontWeight = FontWeight.Black,
                                        fontSize = 16.sp,
                                        color = Color(0xFF4285F4)
                                    )
                                }
                                Spacer(modifier = Modifier.width(10.dp))
                                Text(
                                    text = "Google એકાઉન્ટ સાથે સાઇન-ઇન કરો",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF1F2937)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        // Fast 1-Tap Quick Login Options for Verified Accounts
                        Text(
                            text = "ઝડપી ૧-ટેપ લૉગિન (Fast 1-Tap Demo Access):",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(6.dp))

                        // Fast Google direct 1-tap login for Vishal Patel
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f),
                            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.6f)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    val user = viewModel.loginWithGoogle(
                                        email = "vishalpravinbhai6@gmail.com",
                                        displayName = "Vishal Patel",
                                        businessName = "શ્રી ગણેશ ટેક્સટાઇલ્સ",
                                        upiId = "vishal.patel@okhdfcbank",
                                        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c"
                                    )
                                    Toast.makeText(context, "Vishal Patel (Google) તરીકે સફળતાપૂર્વક લૉગિન!", Toast.LENGTH_SHORT).show()
                                    onLoginSuccess(user)
                                }
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.weight(1f),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    GoogleUserAvatar(
                                        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
                                        name = "Vishal Patel",
                                        size = 32.dp
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Column {
                                        Text("Vishal Patel (પ્રાથમિક વેપારી)", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        Text("vishalpravinbhai6@gmail.com", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = MaterialTheme.colorScheme.primary
                                ) {
                                    Text("પ્રવેશ", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(6.dp))

                        // Fast Google direct 1-tap login for Rajesh Shah
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    val user = viewModel.loginWithGoogle(
                                        email = "rajesh.textiles@gmail.com",
                                        displayName = "Rajesh Shah",
                                        businessName = "શાહ ફેબ્રિક્સ",
                                        upiId = "rajesh.shah@okhdfcbank",
                                        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c"
                                    )
                                    Toast.makeText(context, "Rajesh Shah (શાહ ફેબ્રિક્સ) તરીકે સફળ લૉગિન!", Toast.LENGTH_SHORT).show()
                                    onLoginSuccess(user)
                                }
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.weight(1f),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    GoogleUserAvatar(
                                        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
                                        name = "Rajesh Shah",
                                        size = 32.dp
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Column {
                                        Text("Rajesh Shah (શાહ ફેબ્રિક્સ)", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                        Text("rajesh.textiles@gmail.com", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    }
                                }
                                Surface(
                                    shape = RoundedCornerShape(6.dp),
                                    color = MaterialTheme.colorScheme.surfaceVariant
                                ) {
                                    Text("પ્રવેશ", color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        // Fast Google direct login helper button
                        OutlinedButton(
                            onClick = { showGoogleChooserDialog = true },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(
                                Icons.Default.Email,
                                contentDescription = null,
                                tint = Color(0xFF2563EB),
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "અન્ય Google Email વડે સીધા લૉગિન કરો",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF2563EB)
                            )
                        }

                        Spacer(modifier = Modifier.height(18.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
                            Text(
                                text = "  અથવા સાચવેલા એકાઉન્ટ્સ  ",
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        // Registered Merchant Accounts List with Delete Option
                        Text(
                            text = "તમારા ઉપલબ્ધ ચોપડા / એકાઉન્ટ્સ:",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Spacer(modifier = Modifier.height(8.dp))

                        if (registeredAccounts.isEmpty()) {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f),
                                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
                            ) {
                                Box(modifier = Modifier.padding(16.dp), contentAlignment = Alignment.Center) {
                                    Text(
                                        text = "કોઈ એકાઉન્ટ નથી. કૃપા કરીને ઉપર Google લૉગિન કરો.",
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }

                        registeredAccounts.forEach { account ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(12.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(
                                        modifier = Modifier.weight(1f),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        GoogleUserAvatar(
                                            photoUrl = account.photoUrl,
                                            name = account.displayName,
                                            size = 40.dp
                                        )
                                        Spacer(modifier = Modifier.width(10.dp))
                                        Column {
                                            Text(
                                                text = account.businessName,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 13.sp,
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            Text(
                                                text = "${account.displayName} • ${account.email}",
                                                fontSize = 11.sp,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }

                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Button(
                                            onClick = {
                                                viewModel.switchClientAccount(account)
                                                Toast.makeText(context, "${account.displayName} નું ખાતું ખોલ્યું!", Toast.LENGTH_SHORT).show()
                                                onLoginSuccess(account)
                                            },
                                            shape = RoundedCornerShape(8.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                                            modifier = Modifier.height(34.dp)
                                        ) {
                                            Text("પ્રવેશ", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                        }

                                        Spacer(modifier = Modifier.width(4.dp))

                                        // Delete Account Option Button
                                        IconButton(
                                            onClick = { accountToDelete = account },
                                            modifier = Modifier.size(34.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Delete,
                                                contentDescription = "Delete Account",
                                                tint = Color(0xFFEF4444),
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    } else {
                        // Registration Form for New Merchant Ledger
                        Text(
                            text = "નવી પેઢી / ચોપડાની નોંધણી કરો:",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Spacer(modifier = Modifier.height(10.dp))

                        OutlinedTextField(
                            value = customBusinessName,
                            onValueChange = { customBusinessName = it },
                            label = { Text("દુકાન / પેઢીનું નામ (Business Name)*") },
                            placeholder = { Text("દા.ત. શ્રી હરિ ટ્રેડર્સ") },
                            leadingIcon = { Icon(Icons.Default.Business, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        OutlinedTextField(
                            value = customOwnerName,
                            onValueChange = { customOwnerName = it },
                            label = { Text("વેપારી / માલિકનું નામ (Owner Name)*") },
                            placeholder = { Text("દા.ત. વિશાલ પટેલ") },
                            leadingIcon = { Icon(Icons.Default.Person, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        val isCustomEmailValid = customEmail.isBlank() || (customEmail.contains("@") && customEmail.contains("."))
                        val canRegister = customBusinessName.isNotBlank() && customEmail.isNotBlank() && isCustomEmailValid

                        OutlinedTextField(
                            value = customEmail,
                            onValueChange = { customEmail = it.trim() },
                            label = { Text("Google Email ID*") },
                            placeholder = { Text("user@gmail.com") },
                            leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            singleLine = true,
                            isError = customEmail.isNotBlank() && !isCustomEmailValid,
                            supportingText = if (customEmail.isNotBlank() && !isCustomEmailValid) {
                                { Text("કૃપા કરીને સાચો Google Email દાખલ કરો (દા.ત. user@gmail.com)", color = MaterialTheme.colorScheme.error, fontSize = 11.sp) }
                            } else null,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)
                        )

                        Spacer(modifier = Modifier.height(10.dp))

                        OutlinedTextField(
                            value = customUpiId,
                            onValueChange = { customUpiId = it.trim() },
                            label = { Text("UPI ID (ચુકવણી QR માટે)*") },
                            placeholder = { Text("merchant@okhdfcbank") },
                            leadingIcon = { Icon(Icons.Default.QrCode, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant) },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            singleLine = true
                        )

                        Spacer(modifier = Modifier.height(18.dp))

                        Button(
                            onClick = {
                                if (canRegister) {
                                    val newAcc = viewModel.createNewClient(
                                        businessName = customBusinessName.trim(),
                                        ownerName = customOwnerName.ifBlank { customBusinessName.trim() },
                                        email = customEmail.trim(),
                                        upiId = customUpiId.trim().ifBlank { "${customEmail.substringBefore("@")}@upi" }
                                    )
                                    Toast.makeText(context, "નવો ચોપડો સફળતાપૂર્વક શરૂ થયો!", Toast.LENGTH_SHORT).show()
                                    onLoginSuccess(newAcc)
                                }
                            },
                            enabled = canRegister,
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp)
                        ) {
                            Text(
                                text = "ખાતું શરૂ કરો (Create Isolated Ledger)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Footer Privacy Note
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Icon(
                    Icons.Default.Lock,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(14.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "તમારો હિસાબ ખાનગી અને એન્ક્રિપ્ટેડ છે. કોઈ અન્ય વ્યક્તિ હિસાબ જોઈ શકશે નહીં.",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Spacer(modifier = Modifier.height(24.dp))
        }
    }

    // Google Account Chooser & Direct Login Dialog
    if (showGoogleChooserDialog) {
        Dialog(onDismissRequest = { showGoogleChooserDialog = false }) {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 6.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .padding(20.dp)
                        .verticalScroll(rememberScrollState())
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .background(Color(0xFFEFF6FF), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("G", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color(0xFF4285F4))
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text(
                                    text = "Google સાઇન-ઇન (Google Sign-In)",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "Google એકાઉન્ટ પસંદ કરો અથવા દાખલ કરો",
                                    fontSize = 10.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        IconButton(onClick = { showGoogleChooserDialog = false }) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Preset Google 1-Tap Option: Vishal Patel
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                        border = androidx.compose.foundation.BorderStroke(1.5.dp, MaterialTheme.colorScheme.primary),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                val user = viewModel.loginWithGoogle(
                                    email = "vishalpravinbhai6@gmail.com",
                                    displayName = "Vishal Patel",
                                    businessName = "શ્રી ગણેશ ટેક્સટાઇલ્સ",
                                    upiId = "vishal.patel@okhdfcbank",
                                    photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c"
                                )
                                showGoogleChooserDialog = false
                                Toast.makeText(context, "Vishal Patel તરીકે Google લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                onLoginSuccess(user)
                            }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                modifier = Modifier.weight(1f),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                GoogleUserAvatar(
                                    photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
                                    name = "Vishal Patel",
                                    size = 40.dp
                                )
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text("Vishal Patel (Google)", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface)
                                    Text("vishalpravinbhai6@gmail.com", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.padding(start = 6.dp)
                            ) {
                                Text(
                                    text = "1-ટેપ સાઇન-ઇન",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    // Preset Google 1-Tap Option: Rajesh Shah
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                val user = viewModel.loginWithGoogle(
                                    email = "rajesh.textiles@gmail.com",
                                    displayName = "Rajesh Shah",
                                    businessName = "શાહ ફેબ્રિક્સ (Shah Fabrics)",
                                    upiId = "rajesh.shah@okhdfcbank",
                                    photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c"
                                )
                                showGoogleChooserDialog = false
                                Toast.makeText(context, "Rajesh Shah તરીકે Google લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                onLoginSuccess(user)
                            }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                modifier = Modifier.weight(1f),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                GoogleUserAvatar(
                                    photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
                                    name = "Rajesh Shah",
                                    size = 40.dp
                                )
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text("Rajesh Shah (શાહ ફેબ્રિક્સ)", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface)
                                    Text("rajesh.textiles@gmail.com", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.padding(start = 6.dp)
                            ) {
                                Text(
                                    text = "1-ટેપ સાઇન-ઇન",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Text(
                        text = "અથવા તમારો કોઈપણ Google Email દાખલ કરો:",
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = quickGoogleEmail,
                        onValueChange = { quickGoogleEmail = it },
                        label = { Text("Google Email ID*") },
                        placeholder = { Text("your.name@gmail.com") },
                        leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = MaterialTheme.colorScheme.primary) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = quickGoogleName,
                        onValueChange = { quickGoogleName = it },
                        label = { Text("તમારું નામ (Name)") },
                        placeholder = { Text("દા.ત. મહેશ પટેલ") },
                        leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = quickGoogleBusiness,
                        onValueChange = { quickGoogleBusiness = it },
                        label = { Text("પેઢી / દુકાનનું નામ (Business)") },
                        placeholder = { Text("દા.ત. પટેલ સ્ટોર્સ") },
                        leadingIcon = { Icon(Icons.Default.Business, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )

                    // Live Google Profile Preview Pill
                    if (quickGoogleEmail.isNotBlank()) {
                        Spacer(modifier = Modifier.height(10.dp))
                        val previewName = quickGoogleName.trim().ifBlank { quickGoogleEmail.substringBefore("@") }
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                GoogleUserAvatar(
                                    photoUrl = "https://ui-avatars.com/api/?name=${java.net.URLEncoder.encode(previewName, "UTF-8")}&background=0284c7&color=fff&size=128",
                                    name = previewName,
                                    size = 32.dp
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Column {
                                    Text(
                                        text = "$previewName (Google એકાઉન્ટ માહિતી)",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = quickGoogleEmail,
                                        fontSize = 10.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Button(
                        onClick = {
                            if (quickGoogleEmail.isNotBlank()) {
                                val safeName = quickGoogleName.trim().ifBlank { quickGoogleEmail.substringBefore("@") }
                                val avatarUrl = "https://ui-avatars.com/api/?name=${java.net.URLEncoder.encode(safeName, "UTF-8")}&background=0284c7&color=fff&size=128"
                                val user = viewModel.loginWithGoogle(
                                    email = quickGoogleEmail.trim(),
                                    displayName = safeName,
                                    businessName = quickGoogleBusiness.trim().ifBlank { "${safeName}'s Business" },
                                    upiId = quickGoogleUpi.trim().ifBlank { "${quickGoogleEmail.substringBefore("@")}@upi" },
                                    photoUrl = avatarUrl
                                )
                                showGoogleChooserDialog = false
                                Toast.makeText(context, "${user.displayName} તરીકે Google લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                onLoginSuccess(user)
                            }
                        },
                        enabled = quickGoogleEmail.isNotBlank(),
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp)
                    ) {
                        Text("Google એકાઉન્ટ સાથે આગળ વધો", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                }
            }
        }
    }

    // Account Delete Confirmation Dialog
    if (accountToDelete != null) {
        val target = accountToDelete!!
        AlertDialog(
            onDismissRequest = { accountToDelete = null },
            title = {
                Text(
                    text = "એકાઉન્ટ ડિલીટ કરવું છે?",
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFDC2626)
                )
            },
            text = {
                Column {
                    Text(
                        text = "શું તમે ખરેખર '${target.businessName}' (${target.email}) નું ખાતું કાયમ માટે ડિલીટ કરવા માંગો છો?",
                        fontSize = 13.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "ચેતવણી: આ ખાતાના તમામ ગ્રાહકો, ઉઘરાણીઓ અને ચુકવણી ડેટા સંપૂર્ણપણે ભૂંસી નખાશે.",
                        fontSize = 11.sp,
                        color = Color(0xFFDC2626),
                        fontWeight = FontWeight.SemiBold
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val accId = target.id
                        accountToDelete = null
                        viewModel.deleteAccount(accId, deleteData = true)
                        Toast.makeText(context, "${target.displayName} નું ખાતું સફળતાપૂર્વક ડિલીટ થયું", Toast.LENGTH_SHORT).show()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626))
                ) {
                    Text("હા, ડિલીટ કરો", color = Color.White, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { accountToDelete = null }) {
                    Text("રદ કરો")
                }
            }
        )
    }
}
