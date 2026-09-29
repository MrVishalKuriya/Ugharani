package com.example.ui.theme

import android.content.Context
import android.content.SharedPreferences
import com.example.data.repository.UgharaniRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

enum class ThemeMode {
    SYSTEM,
    LIGHT,
    DARK
}

class ThemeManager(
    private val context: Context,
    private val repository: UgharaniRepository
) {
    private val prefs: SharedPreferences = context.getSharedPreferences("ugharani_theme_prefs", Context.MODE_PRIVATE)
    private val coroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val _themeMode = MutableStateFlow(getStoredThemeMode())
    val themeMode: StateFlow<ThemeMode> = _themeMode.asStateFlow()

    init {
        // Observe and sync from local Room database
        coroutineScope.launch {
            repository.getThemeModeFlow().collect { dbModeString ->
                if (!dbModeString.isNullOrBlank()) {
                    try {
                        val parsed = ThemeMode.valueOf(dbModeString)
                        if (_themeMode.value != parsed) {
                            _themeMode.value = parsed
                            prefs.edit().putString("selected_theme_mode", parsed.name).apply()
                        }
                    } catch (e: Exception) {
                        // ignore parsing error
                    }
                }
            }
        }
    }

    private fun getStoredThemeMode(): ThemeMode {
        val stored = prefs.getString("selected_theme_mode", ThemeMode.SYSTEM.name)
        return try {
            ThemeMode.valueOf(stored ?: ThemeMode.SYSTEM.name)
        } catch (e: Exception) {
            ThemeMode.SYSTEM
        }
    }

    fun setThemeMode(mode: ThemeMode) {
        _themeMode.value = mode
        prefs.edit().putString("selected_theme_mode", mode.name).apply()

        // Persist to local Room database
        coroutineScope.launch {
            try {
                repository.saveThemeMode(mode.name)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    fun toggleLightDark(currentIsDark: Boolean) {
        val next = if (currentIsDark) ThemeMode.LIGHT else ThemeMode.DARK
        setThemeMode(next)
    }

    fun isDarkTheme(systemInDark: Boolean): Boolean {
        return when (_themeMode.value) {
            ThemeMode.LIGHT -> false
            ThemeMode.DARK -> true
            ThemeMode.SYSTEM -> systemInDark
        }
    }
}
