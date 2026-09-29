package com.example.supabase

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import java.util.concurrent.TimeUnit

object SupabaseApiClient {

    private val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    private fun getBaseHeaders(): Map<String, String> {
        val key = SupabaseConfig.currentAnonKey
        return mapOf(
            "apikey" to key,
            "Authorization" to "Bearer $key",
            "Content-Type" to "application/json"
        )
    }

    /**
     * Tests connectivity to Supabase project
     */
    suspend fun testConnection(): Pair<Boolean, Long> = withContext(Dispatchers.IO) {
        val start = System.currentTimeMillis()
        try {
            val url = "${SupabaseConfig.getRestUrl()}/profiles?select=count"
            val requestBuilder = Request.Builder().url(url).get()
            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val latency = System.currentTimeMillis() - start
            val success = response.isSuccessful || response.code == 401 || response.code == 404 || response.code == 200 || response.code == 206
            response.close()
            Pair(success, latency)
        } catch (e: Exception) {
            val latency = System.currentTimeMillis() - start
            Pair(false, latency)
        }
    }

    /**
     * Upserts profile into Supabase profiles table
     */
    suspend fun upsertProfile(dto: SupabaseProfileDto): Boolean = withContext(Dispatchers.IO) {
        try {
            val url = "${SupabaseConfig.getRestUrl()}/profiles"
            val body = dto.toJson().toString().toRequestBody(JSON_MEDIA_TYPE)
            val requestBuilder = Request.Builder()
                .url(url)
                .post(body)
                .addHeader("Prefer", "resolution=merge-duplicates")

            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val success = response.isSuccessful
            response.close()
            success
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }

    /**
     * Upserts a list of customers to Supabase
     */
    suspend fun upsertCustomers(customers: List<SupabaseCustomerDto>): Boolean = withContext(Dispatchers.IO) {
        if (customers.isEmpty()) return@withContext true
        try {
            val url = "${SupabaseConfig.getRestUrl()}/customers"
            val jsonArray = JSONArray()
            customers.forEach { jsonArray.put(it.toJson()) }

            val body = jsonArray.toString().toRequestBody(JSON_MEDIA_TYPE)
            val requestBuilder = Request.Builder()
                .url(url)
                .post(body)
                .addHeader("Prefer", "resolution=merge-duplicates")

            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val success = response.isSuccessful
            response.close()
            success
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }

    /**
     * Upserts a list of dues to Supabase
     */
    suspend fun upsertDues(dues: List<SupabaseDueDto>): Boolean = withContext(Dispatchers.IO) {
        if (dues.isEmpty()) return@withContext true
        try {
            val url = "${SupabaseConfig.getRestUrl()}/dues"
            val jsonArray = JSONArray()
            dues.forEach { jsonArray.put(it.toJson()) }

            val body = jsonArray.toString().toRequestBody(JSON_MEDIA_TYPE)
            val requestBuilder = Request.Builder()
                .url(url)
                .post(body)
                .addHeader("Prefer", "resolution=merge-duplicates")

            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val success = response.isSuccessful
            response.close()
            success
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }

    /**
     * Upserts payments to Supabase
     */
    suspend fun upsertPayments(payments: List<SupabasePaymentDto>): Boolean = withContext(Dispatchers.IO) {
        if (payments.isEmpty()) return@withContext true
        try {
            val url = "${SupabaseConfig.getRestUrl()}/payments"
            val jsonArray = JSONArray()
            payments.forEach { jsonArray.put(it.toJson()) }

            val body = jsonArray.toString().toRequestBody(JSON_MEDIA_TYPE)
            val requestBuilder = Request.Builder()
                .url(url)
                .post(body)
                .addHeader("Prefer", "resolution=merge-duplicates")

            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val success = response.isSuccessful
            response.close()
            success
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }

    /**
     * Fetches remote customers from Supabase
     */
    suspend fun fetchRemoteCustomers(): List<SupabaseCustomerDto> = withContext(Dispatchers.IO) {
        try {
            val url = "${SupabaseConfig.getRestUrl()}/customers?select=*"
            val requestBuilder = Request.Builder().url(url).get()
            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val bodyString = response.body?.string() ?: "[]"
            response.close()

            val jsonArray = JSONArray(bodyString)
            val list = mutableListOf<SupabaseCustomerDto>()
            for (i in 0 until jsonArray.length()) {
                list.add(SupabaseCustomerDto.fromJson(jsonArray.getJSONObject(i)))
            }
            list
        } catch (e: Exception) {
            emptyList()
        }
    }

    /**
     * Fetches remote dues from Supabase
     */
    suspend fun fetchRemoteDues(): List<SupabaseDueDto> = withContext(Dispatchers.IO) {
        try {
            val url = "${SupabaseConfig.getRestUrl()}/dues?select=*"
            val requestBuilder = Request.Builder().url(url).get()
            getBaseHeaders().forEach { (k, v) -> requestBuilder.addHeader(k, v) }

            val response = client.newCall(requestBuilder.build()).execute()
            val bodyString = response.body?.string() ?: "[]"
            response.close()

            val jsonArray = JSONArray(bodyString)
            val list = mutableListOf<SupabaseDueDto>()
            for (i in 0 until jsonArray.length()) {
                list.add(SupabaseDueDto.fromJson(jsonArray.getJSONObject(i)))
            }
            list
        } catch (e: Exception) {
            emptyList()
        }
    }
}
