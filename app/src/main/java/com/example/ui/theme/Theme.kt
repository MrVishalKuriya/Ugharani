package com.example.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

private val DarkColorScheme = darkColorScheme(
    primary = GoogleBlueDark,
    onPrimary = Color(0xFF041E49),
    primaryContainer = GoogleBlueContainerDark,
    onPrimaryContainer = Color(0xFFD3E3FD),
    secondary = GoogleGreenDark,
    onSecondary = Color(0xFF0A3818),
    secondaryContainer = GoogleGreenContainerDark,
    onSecondaryContainer = Color(0xFFC4EED0),
    tertiary = GoogleYellowDark,
    onTertiary = Color(0xFF3B2D00),
    background = GoogleBackgroundDark,
    onBackground = GoogleOnSurfaceDark,
    surface = GoogleSurfaceDark,
    onSurface = GoogleOnSurfaceDark,
    surfaceVariant = GoogleSurfaceVariantDark,
    onSurfaceVariant = GoogleOnSurfaceVariantDark,
    outline = GoogleOutlineDark,
    outlineVariant = GoogleOutlineVariantDark,
    error = GoogleRedDark,
    onError = Color(0xFF601410)
)

private val LightColorScheme = lightColorScheme(
    primary = GoogleBlue,
    onPrimary = Color.White,
    primaryContainer = GoogleBlueContainer,
    onPrimaryContainer = Color(0xFF041E49),
    secondary = GoogleGreen,
    onSecondary = Color.White,
    secondaryContainer = GoogleGreenContainer,
    onSecondaryContainer = Color(0xFF0A3818),
    tertiary = GoogleYellow,
    onTertiary = Color.White,
    background = GoogleBackgroundLight,
    onBackground = GoogleOnSurfaceLight,
    surface = GoogleSurfaceLight,
    onSurface = GoogleOnSurfaceLight,
    surfaceVariant = GoogleSurfaceVariantLight,
    onSurfaceVariant = GoogleOnSurfaceVariantLight,
    outline = GoogleOutlineLight,
    outlineVariant = GoogleOutlineVariantLight,
    error = GoogleRed,
    onError = Color.White
)

val LocalIsDarkTheme = staticCompositionLocalOf { false }

@Composable
fun MyApplicationTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit,
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    CompositionLocalProvider(LocalIsDarkTheme provides darkTheme) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = Typography,
            content = content
        )
    }
}
