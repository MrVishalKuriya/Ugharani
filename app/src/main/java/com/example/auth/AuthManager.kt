package com.example.auth

import android.content.Context
import android.content.SharedPreferences
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject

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

        val currentId = prefs.getString("current_user_id", null) ?: DemoAccounts.VISHAL_GOOGLE.id
        _currentUser.value = list.find { it.id == currentId } ?: list.firstOrNull()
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

    fun loginWithGoogleAccount(email: String, displayName: String, businessName: String = "", upiId: String = "") {
        val cleanEmail = email.trim().lowercase()
        val existing = _registeredAccounts.value.find { it.email.equals(cleanEmail, ignoreCase = true) }

        if (existing != null) {
            switchUser(existing)
        } else {
            val newId = "usr_g_" + cleanEmail.replace("@", "_").replace(".", "_")
            val newAccount = UserAccount(
                id = newId,
                email = cleanEmail,
                displayName = displayName.ifBlank { cleanEmail.substringBefore("@") },
                authProvider = "GOOGLE",
                businessName = businessName.ifBlank { "${displayName}'s Business" },
                upiId = upiId.ifBlank { "${cleanEmail.substringBefore("@")}@okhdfcbank" }
            )
            val updated = _registeredAccounts.value.toMutableList().apply { add(newAccount) }
            _registeredAccounts.value = updated
            saveAccountsToPrefs(updated)
            switchUser(newAccount)
        }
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

    fun signOut() {
        prefs.edit().remove("current_user_id").apply()
        _currentUser.value = null
    }

    /**
     * Executes Google Credential Manager request
     */
    suspend fun performGoogleSignInWithCredentialManager(
        serverClientId: String? = null,
        onSuccess: (email: String, name: String) -> Unit,
        onError: (String) -> Unit
    ) {
        try {
            val credentialManager = CredentialManager.create(context)
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(serverClientId ?: "10839281928-ai-studio-client.apps.googleusercontent.com")
                .setAutoSelectEnabled(false)
                .build()

            val request = GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build()

            val result = credentialManager.getCredential(context, request)
            val credential = result.credential

            if (credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                val email = googleIdTokenCredential.id
                val name = googleIdTokenCredential.displayName ?: email.substringBefore("@")
                loginWithGoogleAccount(email, name)
                onSuccess(email, name)
            } else {
                onError("Unexpected credential type: ${credential.type}")
            }
        } catch (e: GetCredentialException) {
            onError("Google Sign-In canceled or unavailable: ${e.localizedMessage}")
        } catch (e: Exception) {
            onError("Authentication error: ${e.localizedMessage ?: "Unknown error"}")
        }
    }
}
