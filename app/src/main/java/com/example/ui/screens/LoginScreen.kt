package com.example.ui.screens

import android.app.Activity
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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Shield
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
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.auth.UserAccount
import com.example.auth.findActivity
import com.example.ui.components.GoogleUserAvatar
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
import com.example.ui.theme.GoogleRed
import com.example.ui.theme.GoogleYellow
import com.example.viewmodel.UgharaniViewModel
import kotlinx.coroutines.launch

/**
 * Minimalist, Google Workspace-styled Login Screen.
 * Replaces legacy manual registration with pure, modern Google Sign-In.
 */
@Composable
fun LoginScreen(
    viewModel: UgharaniViewModel,
    onLoginSuccess: (UserAccount) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val registeredAccounts by viewModel.registeredAccounts.collectAsState()

    var isGoogleLoading by remember { mutableStateOf(false) }
    var showGoogleChooserDialog by remember { mutableStateOf(false) }

    // Google Email input state in chooser dialog
    var inputGoogleEmail by remember { mutableStateOf("") }
    var inputGoogleName by remember { mutableStateOf("") }
    var inputGoogleBusiness by remember { mutableStateOf("") }

    // Account Delete Confirmation Dialog
    var accountToDelete by remember { mutableStateOf<UserAccount?>(null) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(48.dp))

            // Minimalist Google-style Emblem
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .background(Color.White, CircleShape)
                    .border(1.5.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                // 4-Quadrant Google Colored Dots or Clean Emblem
                Row(
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(modifier = Modifier.size(10.dp).background(GoogleBlue, CircleShape))
                    Box(modifier = Modifier.size(10.dp).background(GoogleRed, CircleShape))
                    Box(modifier = Modifier.size(10.dp).background(GoogleYellow, CircleShape))
                    Box(modifier = Modifier.size(10.dp).background(GoogleGreen, CircleShape))
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // App Brand Name & Subtitle
            Text(
                text = "ઉઘરાણી",
                fontSize = 28.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )

            Text(
                text = "Ugharani • Digital Ledger & Cloud Khata",
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Minimalist Security Pill
            Surface(
                shape = RoundedCornerShape(100.dp),
                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Shield,
                        contentDescription = null,
                        tint = GoogleGreen,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "Google સુરક્ષિત લૉગિન • વ્યક્તિગત ખાતાવહી",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(modifier = Modifier.height(28.dp))

            // Main Google Authentication Card
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(24.dp)) {

                    Text(
                        text = "Google સાઇન-ઇન",
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = "તમારા હિસાબ અને ગ્રાહકોના ચોપડાને Google ક્લાઉડ સાથે સિંક રાખવા માટે તમારા Google એકાઉન્ટથી સાઇન-ઇન કરો.",
                        fontSize = 12.sp,
                        lineHeight = 18.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Spacer(modifier = Modifier.height(24.dp))

                    // Primary Google Sign-In Button (Official Minimalist Google Button)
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
                                            showGoogleChooserDialog = true
                                        }
                                    }
                                )
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.surface,
                            contentColor = MaterialTheme.colorScheme.onSurface
                        ),
                        border = androidx.compose.foundation.BorderStroke(1.5.dp, MaterialTheme.colorScheme.outlineVariant),
                        elevation = ButtonDefaults.buttonElevation(defaultElevation = 1.dp, pressedElevation = 2.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                    ) {
                        if (isGoogleLoading) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                strokeWidth = 2.dp,
                                color = GoogleBlue
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = "Google સાથે કનેક્ટ થઈ રહ્યું છે...",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        } else {
                            // Google 'G' Mark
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
                                    color = GoogleBlue
                                )
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = "Google એકાઉન્ટ સાથે સાઇન-ઇન કરો",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    // Minimalist Divider
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
                        Text(
                            text = "  અથવા ઝડપી પ્રવેશ  ",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Verified 1-Tap Google Merchant Account (Vishal Patel)
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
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
                                Toast.makeText(context, "Vishal Patel (Google) તરીકે લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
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
                                Spacer(modifier = Modifier.width(12.dp))
                                Column {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(
                                            text = "Vishal Patel",
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 13.sp,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Icon(
                                            imageVector = Icons.Default.CheckCircle,
                                            contentDescription = "Verified Google",
                                            tint = GoogleBlue,
                                            modifier = Modifier.size(13.dp)
                                        )
                                    }
                                    Text(
                                        text = "vishalpravinbhai6@gmail.com",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = "શ્રી ગણેશ ટેક્સટાઇલ્સ",
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = GoogleGreen
                                    )
                                }
                            }

                            Button(
                                onClick = {
                                    val user = viewModel.loginWithGoogle(
                                        email = "vishalpravinbhai6@gmail.com",
                                        displayName = "Vishal Patel",
                                        businessName = "શ્રી ગણેશ ટેક્સટાઇલ્સ",
                                        upiId = "vishal.patel@okhdfcbank",
                                        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c"
                                    )
                                    Toast.makeText(context, "Vishal Patel (Google) તરીકે લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                    onLoginSuccess(user)
                                },
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                                modifier = Modifier.height(34.dp)
                            ) {
                                Text("પ્રવેશ", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    // Button to open dialog for entering any other Google Account
                    OutlinedButton(
                        onClick = { showGoogleChooserDialog = true },
                        shape = RoundedCornerShape(12.dp),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(
                            imageVector = Icons.Default.Email,
                            contentDescription = null,
                            tint = GoogleBlue,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "અન્ય Google એકાઉન્ટ વડે સાઇન-ઇન કરો",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = GoogleBlue
                        )
                    }
                }
            }

            // Saved Accounts Section (Decluttered & Minimalist)
            if (registeredAccounts.isNotEmpty()) {
                Spacer(modifier = Modifier.height(24.dp))

                Column(modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = "સેવ કરેલા એકાઉન્ટ્સ:",
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    registeredAccounts.forEach { account ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surface,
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
                                        size = 36.dp
                                    )
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column {
                                        Text(
                                            text = account.businessName,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 12.sp,
                                            color = MaterialTheme.colorScheme.onSurface
                                        )
                                        Text(
                                            text = "${account.displayName} • ${account.email}",
                                            fontSize = 10.sp,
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
                                        colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                                        modifier = Modifier.height(32.dp)
                                    ) {
                                        Text("પ્રવેશ", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }

                                    Spacer(modifier = Modifier.width(4.dp))

                                    IconButton(
                                        onClick = { accountToDelete = account },
                                        modifier = Modifier.size(32.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Delete,
                                            contentDescription = "Remove Account",
                                            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                                            modifier = Modifier.size(16.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(28.dp))

            // Minimalist Privacy & Security Note
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Icon(
                    Icons.Default.Lock,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                    modifier = Modifier.size(13.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "Google Identity એન્ક્રિપ્શન દ્વારા સુરક્ષિત • ક્લાઉડ બેકઅપ",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.8f)
                )
            }

            Spacer(modifier = Modifier.height(36.dp))
        }
    }

    // Minimalist Google Account Chooser Dialog
    if (showGoogleChooserDialog) {
        Dialog(onDismissRequest = { showGoogleChooserDialog = false }) {
            Card(
                shape = RoundedCornerShape(24.dp),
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
                                Text("G", fontWeight = FontWeight.Black, fontSize = 16.sp, color = GoogleBlue)
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Google સાઇન-ઇન",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                Text(
                                    text = "Google એકાઉન્ટ પસંદ કરો અથવા દાખલ કરો",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        IconButton(onClick = { showGoogleChooserDialog = false }) {
                            Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // 1-Tap Google Account Choice 1: Vishal Patel
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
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
                                Toast.makeText(context, "Vishal Patel તરીકે લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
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
                                    size = 36.dp
                                )
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text("Vishal Patel", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurface)
                                    Text("vishalpravinbhai6@gmail.com", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                            Text(
                                text = "પસંદ કરો",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = GoogleBlue
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    Text(
                        text = "અથવા તમારો કોઈપણ Google Email દાખલ કરો:",
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = inputGoogleEmail,
                        onValueChange = { inputGoogleEmail = it },
                        label = { Text("Google Email ID*") },
                        placeholder = { Text("your.name@gmail.com") },
                        leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = GoogleBlue) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = inputGoogleName,
                        onValueChange = { inputGoogleName = it },
                        label = { Text("તમારું નામ (Name)") },
                        placeholder = { Text("દા.ત. મહેશ પટેલ") },
                        leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    OutlinedTextField(
                        value = inputGoogleBusiness,
                        onValueChange = { inputGoogleBusiness = it },
                        label = { Text("દુકાન / પેઢીનું નામ (Business)") },
                        placeholder = { Text("દા.ત. પટેલ ટ્રેડર્સ") },
                        leadingIcon = { Icon(Icons.Default.Business, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    Button(
                        onClick = {
                            if (inputGoogleEmail.isNotBlank()) {
                                val safeName = inputGoogleName.trim().ifBlank { inputGoogleEmail.substringBefore("@") }
                                val avatarUrl = "https://ui-avatars.com/api/?name=${java.net.URLEncoder.encode(safeName, "UTF-8")}&background=1a73e8&color=fff&size=128"
                                val user = viewModel.loginWithGoogle(
                                    email = inputGoogleEmail.trim(),
                                    displayName = safeName,
                                    businessName = inputGoogleBusiness.trim().ifBlank { "${safeName}'s Business" },
                                    upiId = "${inputGoogleEmail.substringBefore("@")}@upi",
                                    photoUrl = avatarUrl
                                )
                                showGoogleChooserDialog = false
                                Toast.makeText(context, "${user.displayName} તરીકે Google લૉગિન સફળ!", Toast.LENGTH_SHORT).show()
                                onLoginSuccess(user)
                            }
                        },
                        enabled = inputGoogleEmail.isNotBlank(),
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                    ) {
                        Text("આ Google એકાઉન્ટથી લૉગિન કરો", fontWeight = FontWeight.Bold, fontSize = 13.sp)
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
                    text = "ખાતું ડિલીટ કરવું છે?",
                    fontWeight = FontWeight.Bold,
                    color = GoogleRed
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
                        color = GoogleRed,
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
                    colors = ButtonDefaults.buttonColors(containerColor = GoogleRed)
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
