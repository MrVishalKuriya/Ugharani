package com.example.auth

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.SharedPreferences
import android.util.Log
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.example.R
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.tasks.await
import org.json.JSONArray
import org.json.JSONObject

fun Context.findActivity(): Activity? {
    var ctx: Context? = this
    while (ctx is ContextWrapper) {
        if (ctx is Activity) return ctx
        ctx = ctx.baseContext
    }
    return null
}

class AuthManager(private val context: Context) {

    private val prefs: SharedPreferences = context.getSharedPreferences("ugharani_auth_prefs", Context.MODE_PRIVATE)

    private val _currentUser = MutableStateFlow<UserAccount?>(null)
    val currentUser: StateFlow<UserAccount?> = _currentUser.asStateFlow()

    private val _registeredAccounts = MutableStateFlow<List<UserAccount>>(emptyList())
    val registeredAccounts: StateFlow<List<UserAccount>> = _registeredAccounts.asStateFlow()

    init {
        loadStoredAccounts()
    }

    private fun loadStoredAccounts() {
        val storedJson = prefs.getString("accounts_list", null)
        val list = mutableListOf<UserAccount>()

        if (!storedJson.isNullOrBlank()) {
            try {
                val array = JSONArray(storedJson)
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    list.add(
                        UserAccount(
                            id = obj.getString("id"),
                            email = obj.getString("email"),
                            displayName = obj.getString("displayName"),
                            photoUrl = obj.optString("photoUrl").ifEmpty { null },
                            authProvider = obj.optString("authProvider", "GOOGLE"),
                            businessName = obj.optString("businessName", "My Business"),
                            upiId = obj.optString("upiId", "merchant@upi")
                        )
                    )
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }

        if (list.isEmpty()) {
            // Seed default primary merchant and demo client
            list.add(DemoAccounts.VISHAL_GOOGLE)
            list.add(DemoAccounts.NEW_CLIENT)
            saveAccountsToPrefs(list)
        }

        _registeredAccounts.value = list

        val isFirstRun = !prefs.contains("has_initialized")
        if (isFirstRun) {
            prefs.edit()
                .putBoolean("has_initialized", true)
                .putString("current_user_id", DemoAccounts.VISHAL_GOOGLE.id)
                .apply()
            _currentUser.value = DemoAccounts.VISHAL_GOOGLE
        }
        val currentId = prefs.getString("current_user_id", null)
        _currentUser.value = (if (currentId != null) list.find { it.id == currentId } else null)
            ?: list.firstOrNull()
            ?: DemoAccounts.VISHAL_GOOGLE
    }

    private fun saveAccountsToPrefs(list: List<UserAccount>) {
        val array = JSONArray()
        list.forEach {
            val obj = JSONObject().apply {
                put("id", it.id)
                put("email", it.email)
                put("displayName", it.displayName)
                put("photoUrl", it.photoUrl ?: "")
                put("authProvider", it.authProvider)
                put("businessName", it.businessName)
                put("upiId", it.upiId)
            }
            array.put(obj)
        }
        prefs.edit().putString("accounts_list", array.toString()).apply()
    }

    fun switchUser(account: UserAccount) {
        prefs.edit().putString("current_user_id", account.id).apply()
        _currentUser.value = account
    }

    fun loginWithGoogleAccount(
        email: String,
        displayName: String,
        businessName: String = "",
        upiId: String = "",
        photoUrl: String? = null,
        customId: String? = null
    ): UserAccount {
        val cleanEmail = email.trim().lowercase()
        val existing = _registeredAccounts.value.find { it.email.equals(cleanEmail, ignoreCase = true) }

        val targetAccount: UserAccount
        if (existing != null) {
            val updatedExisting = existing.copy(
                displayName = displayName.ifBlank { existing.displayName },
                businessName = if (businessName.isNotBlank()) businessName else existing.businessName,
                upiId = if (upiId.isNotBlank()) upiId else existing.upiId,
                photoUrl = photoUrl ?: existing.photoUrl
            )
            val updated = _registeredAccounts.value.map { if (it.id == existing.id) updatedExisting else it }
            _registeredAccounts.value = updated
            saveAccountsToPrefs(updated)
            switchUser(updatedExisting)
            targetAccount = updatedExisting
        } else {
            val newId = customId ?: ("usr_g_" + cleanEmail.replace("@", "_").replace(".", "_"))
            val newAccount = UserAccount(
                id = newId,
                email = cleanEmail,
                displayName = displayName.ifBlank { cleanEmail.substringBefore("@") },
                photoUrl = photoUrl,
                authProvider = "GOOGLE",
                businessName = businessName.ifBlank { "${displayName.ifBlank { cleanEmail.substringBefore("@") }}'s Business" },
                upiId = upiId.ifBlank { "${cleanEmail.substringBefore("@")}@okhdfcbank" }
            )
            val updated = _registeredAccounts.value.toMutableList().apply { add(newAccount) }
            _registeredAccounts.value = updated
            saveAccountsToPrefs(updated)
            switchUser(newAccount)
            targetAccount = newAccount
        }
        return targetAccount
    }

    fun createNewClientAccount(businessName: String, ownerName: String, email: String, upiId: String): UserAccount {
        val cleanEmail = email.trim().lowercase()
        val newId = "usr_cl_" + System.currentTimeMillis().toString().takeLast(8)
        val newAccount = UserAccount(
            id = newId,
            email = cleanEmail,
            displayName = ownerName.trim(),
            authProvider = "GOOGLE",
            businessName = businessName.trim(),
            upiId = upiId.trim()
        )
        val updated = _registeredAccounts.value.toMutableList().apply { add(newAccount) }
        _registeredAccounts.value = updated
        saveAccountsToPrefs(updated)
        switchUser(newAccount)
        return newAccount
    }

    fun deleteAccount(accountId: String) {
        val updated = _registeredAccounts.value.filter { it.id != accountId }
        _registeredAccounts.value = updated
        saveAccountsToPrefs(updated)

        if (_currentUser.value?.id == accountId) {
            val nextUser = updated.firstOrNull()
            if (nextUser != null) {
                switchUser(nextUser)
            } else {
                signOut()
            }
        }
    }

    fun signOut() {
        try {
            FirebaseAuth.getInstance().signOut()
        } catch (e: Exception) {
            Log.w("AuthManager", "FirebaseAuth signOut error: ${e.message}")
        }
        prefs.edit().remove("current_user_id").apply()
        _currentUser.value = null
    }

    /**
     * Executes Google Credential Manager request using activity context if provided
     */
    suspend fun performGoogleSignInWithCredentialManager(
        activityContext: Context? = null,
        serverClientId: String? = null,
        onSuccess: (account: UserAccount) -> Unit,
        onError: (message: String, isCancelled: Boolean) -> Unit
    ) {
        val targetActivity = activityContext?.findActivity() ?: context.findActivity()
        if (targetActivity == null) {
            onError("Activity context required for CredentialManager", false)
            return
        }

        try {
            val clientId = (serverClientId ?: try {
                context.getString(R.string.default_web_client_id)
            } catch (e: Exception) {
                ""
            }).trim()

            if (clientId.isEmpty()) {
                onError("Google Web Client ID is not configured", false)
                return
            }

            val credentialManager = CredentialManager.create(targetActivity)
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(clientId)
                .setAutoSelectEnabled(false)
                .build()

            val request = GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build()

            val result = credentialManager.getCredential(targetActivity, request)
            val credential = result.credential

            if (credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                val email = googleIdTokenCredential.id
                val name = googleIdTokenCredential.displayName ?: email.substringBefore("@")
                val photoUrl = googleIdTokenCredential.profilePictureUri?.toString()
                val idToken = googleIdTokenCredential.idToken

                val finalPhotoUrl = photoUrl ?: "https://ui-avatars.com/api/?name=${java.net.URLEncoder.encode(name, "UTF-8")}&background=0284c7&color=fff&size=128"
                val loggedInAccount = try {
                    if (!idToken.isNullOrBlank()) {
                        val firebaseCred = GoogleAuthProvider.getCredential(idToken, null)
                        val authResult = FirebaseAuth.getInstance().signInWithCredential(firebaseCred).await()
                        val firebaseUser = authResult.user
                        val userPhoto = firebaseUser?.photoUrl?.toString() ?: finalPhotoUrl
                        val customUid = firebaseUser?.uid
                        val userName = firebaseUser?.displayName ?: name
                        val userEmail = firebaseUser?.email ?: email
                        loginWithGoogleAccount(userEmail, userName, photoUrl = userPhoto, customId = customUid)
                    } else {
                        loginWithGoogleAccount(email, name, photoUrl = finalPhotoUrl)
                    }
                } catch (fe: Exception) {
                    Log.w("AuthManager", "FirebaseAuth token sign-in fallback: ${fe.message}")
                    loginWithGoogleAccount(email, name, photoUrl = finalPhotoUrl)
                }

                onSuccess(loggedInAccount)
            } else {
                onError("Unexpected credential type: ${credential.type}", false)
            }
        } catch (e: androidx.credentials.exceptions.GetCredentialCancellationException) {
            Log.d("AuthManager", "User canceled Google sign-in dialog")
            onError("Google Sign-In canceled", true)
        } catch (e: GetCredentialException) {
            Log.w("AuthManager", "CredentialManager exception: ${e.message}")
            onError("Google Sign-In unavailable: ${e.localizedMessage ?: "Unknown error"}", false)
        } catch (e: Exception) {
            Log.w("AuthManager", "Authentication error: ${e.message}")
            onError("Authentication error: ${e.localizedMessage ?: "Unknown error"}", false)
        }
    }
}
