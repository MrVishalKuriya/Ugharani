package com.example.supabase

import com.example.BuildConfig

object SupabaseConfig {
    const val DEFAULT_URL = "https://ymquvammlskqytagawbb.supabase.co"
    const val DEFAULT_ANON_KEY = "sb_publishable_9R23o1jR1TpPdL-NVMaWdA_J8FNJ-ws"
    const val PROJECT_REF = "ymquvammlskqytagawbb"

    var currentUrl: String = try {
        BuildConfig.SUPABASE_URL.ifBlank { DEFAULT_URL }
    } catch (e: Throwable) {
        DEFAULT_URL
    }

    var currentAnonKey: String = try {
        BuildConfig.SUPABASE_ANON_KEY.ifBlank { DEFAULT_ANON_KEY }
    } catch (e: Throwable) {
        DEFAULT_ANON_KEY
    }

    fun getRestUrl(): String {
        val base = currentUrl.trim().removeSuffix("/")
        return "$base/rest/v1"
    }
}
