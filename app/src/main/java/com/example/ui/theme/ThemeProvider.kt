package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import com.example.viewmodel.UgharaniViewModel

interface ThemeController {
    val themeMode: ThemeMode
    val isDark: Boolean
    fun setThemeMode(mode: ThemeMode)
    fun toggleTheme()
}

val LocalThemeController = staticCompositionLocalOf<ThemeController> {
    error("LocalThemeController not provided! Wrap your root composable inside ThemeProvider.")
}

@Composable
fun ThemeProvider(
    viewModel: UgharaniViewModel,
    content: @Composable () -> Unit
) {
    val themeMode by viewModel.themeMode.collectAsState()
    val systemInDark = isSystemInDarkTheme()

    val isDark = when (themeMode) {
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
        ThemeMode.SYSTEM -> systemInDark
    }

    val themeController = remember(themeMode, isDark) {
        object : ThemeController {
            override val themeMode: ThemeMode = themeMode
            override val isDark: Boolean = isDark

            override fun setThemeMode(mode: ThemeMode) {
                viewModel.setThemeMode(mode)
            }

            override fun toggleTheme() {
                viewModel.toggleLightDark(isDark)
            }
        }
    }

    CompositionLocalProvider(
        LocalThemeController provides themeController,
        LocalIsDarkTheme provides isDark
    ) {
        MyApplicationTheme(
            darkTheme = isDark,
            content = content
        )
    }
}
