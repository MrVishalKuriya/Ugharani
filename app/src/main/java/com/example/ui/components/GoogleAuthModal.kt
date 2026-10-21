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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.auth.UserAccount
import com.example.ui.theme.GoogleBlue
import com.example.ui.theme.GoogleGreen
import com.example.ui.theme.GoogleRed
import com.example.viewmodel.UgharaniViewModel

/**
 * Minimalist Google Account Switcher modal matching Google Workspace design.
 */
@Composable
fun GoogleAuthModal(
    viewModel: UgharaniViewModel,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val currentUser by viewModel.currentUser.collectAsState()
    val registeredAccounts by viewModel.registeredAccounts.collectAsState()

    var showAddGoogleAccountInput by remember { mutableStateOf(false) }
    var newGoogleEmail by remember { mutableStateOf("") }
    var newGoogleName by remember { mutableStateOf("") }
    var newGoogleBusiness by remember { mutableStateOf("") }

    var accountToDelete by remember { mutableStateOf<UserAccount?>(null) }

    Dialog(onDismissRequest = onDismiss) {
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
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Header with Google Branding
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
                            Text(
                                text = "G",
                                fontWeight = FontWeight.Black,
                                fontSize = 16.sp,
                                color = GoogleBlue
                            )
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = "Google એકાઉન્ટ",
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Active Account Profile Card
                if (currentUser != null) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            GoogleUserAvatar(
                                photoUrl = currentUser!!.photoUrl,
                                name = currentUser!!.displayName,
                                size = 52.dp
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = currentUser!!.displayName,
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = currentUser!!.email,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                            ) {
                                Text(
                                    text = currentUser!!.businessName,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = GoogleGreen,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))
                }

                // Other Saved Accounts
                val otherAccounts = registeredAccounts.filter { it.id != currentUser?.id }
                if (otherAccounts.isNotEmpty()) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Text(
                            text = "અન્ય એકાઉન્ટ્સ (Switch Accounts):",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(6.dp))

                        otherAccounts.forEach { account ->
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 3.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                viewModel.switchClientAccount(account)
                                                Toast.makeText(context, "${account.displayName} નું ખાતું ખોલ્યું!", Toast.LENGTH_SHORT).show()
                                                onDismiss()
                                            },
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
                                                fontWeight = FontWeight.SemiBold,
                                                fontSize = 12.sp,
                                                color = MaterialTheme.colorScheme.onSurface
                                            )
                                            Text(
                                                text = account.email,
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
                                                onDismiss()
                                            },
                                            shape = RoundedCornerShape(8.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                                            modifier = Modifier.height(30.dp)
                                        ) {
                                            Text("સ્વિચ", fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                        }

                                        Spacer(modifier = Modifier.width(4.dp))

                                        IconButton(
                                            onClick = { accountToDelete = account },
                                            modifier = Modifier.size(30.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Delete,
                                                contentDescription = "Delete",
                                                tint = GoogleRed,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                }

                // Add Another Google Account Section
                OutlinedButton(
                    onClick = { showAddGoogleAccountInput = !showAddGoogleAccountInput },
                    shape = RoundedCornerShape(12.dp),
                    border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(
                        imageVector = if (showAddGoogleAccountInput) Icons.Default.Close else Icons.Default.Add,
                        contentDescription = null,
                        tint = GoogleBlue,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (showAddGoogleAccountInput) "ફોર્મ બંધ કરો" else "બીજું Google એકાઉન્ટ ઉમેરો",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = GoogleBlue
                    )
                }

                if (showAddGoogleAccountInput) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(
                                text = "નવું Google Email દાખલ કરો:",
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = newGoogleEmail,
                                onValueChange = { newGoogleEmail = it },
                                label = { Text("Google Email ID*") },
                                placeholder = { Text("user@gmail.com") },
                                leadingIcon = { Icon(Icons.Default.Email, contentDescription = null, tint = GoogleBlue) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = newGoogleName,
                                onValueChange = { newGoogleName = it },
                                label = { Text("તમારું નામ (Name)") },
                                placeholder = { Text("દા.ત. રમેશભાઈ") },
                                leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            OutlinedTextField(
                                value = newGoogleBusiness,
                                onValueChange = { newGoogleBusiness = it },
                                label = { Text("દુકાન / પેઢીનું નામ") },
                                placeholder = { Text("દા.ત. રમેશ ટ્રેડિંગ") },
                                leadingIcon = { Icon(Icons.Default.Business, contentDescription = null) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(8.dp),
                                singleLine = true
                            )
                            Spacer(modifier = Modifier.height(10.dp))

                            Button(
                                onClick = {
                                    if (newGoogleEmail.isNotBlank()) {
                                        val safeName = newGoogleName.trim().ifBlank { newGoogleEmail.substringBefore("@") }
                                        val avatar = "https://ui-avatars.com/api/?name=${java.net.URLEncoder.encode(safeName, "UTF-8")}&background=1a73e8&color=fff&size=128"
                                        val user = viewModel.loginWithGoogle(
                                            email = newGoogleEmail.trim(),
                                            displayName = safeName,
                                            businessName = newGoogleBusiness.trim().ifBlank { "${safeName}'s Business" },
                                            upiId = "${newGoogleEmail.substringBefore("@")}@upi",
                                            photoUrl = avatar
                                        )
                                        Toast.makeText(context, "${user.displayName} તરીકે પ્રવેશ કર્યો!", Toast.LENGTH_SHORT).show()
                                        onDismiss()
                                    }
                                },
                                enabled = newGoogleEmail.isNotBlank(),
                                shape = RoundedCornerShape(8.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = GoogleBlue),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text("આ Google એકાઉન્ટથી લૉગિન કરો", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }
                }

                HorizontalDivider(
                    modifier = Modifier.padding(vertical = 12.dp),
                    color = MaterialTheme.colorScheme.outlineVariant
                )

                // Google Sign Out Button
                OutlinedButton(
                    onClick = {
                        viewModel.signOut()
                        Toast.makeText(context, "Google એકાઉન્ટ સાઇન આઉટ થયું", Toast.LENGTH_SHORT).show()
                        onDismiss()
                    },
                    shape = RoundedCornerShape(12.dp),
                    border = androidx.compose.foundation.BorderStroke(1.dp, GoogleRed.copy(alpha = 0.5f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ExitToApp,
                        contentDescription = "Sign Out",
                        tint = GoogleRed,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Google સાઇન-આઉટ (Sign Out)",
                        color = GoogleRed,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                }
            }
        }
    }

    // Account Deletion Dialog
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
                        Toast.makeText(context, "${target.displayName} નું ખાતું ડિલીટ થયું", Toast.LENGTH_SHORT).show()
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
