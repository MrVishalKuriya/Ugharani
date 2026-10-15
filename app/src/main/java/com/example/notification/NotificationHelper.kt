package com.example.notification

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.example.MainActivity
import com.example.R
import java.util.Locale

object NotificationHelper {

    const val CHANNEL_ID = "ugharani_khatabook_channel"
    private const val CHANNEL_NAME = "Ugharani Khatabook Alerts"
    private const val CHANNEL_DESC = "Daily dues, payment verification, and collection notifications"

    fun createNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val importance = NotificationManager.IMPORTANCE_HIGH
            val channel = NotificationChannel(CHANNEL_ID, CHANNEL_NAME, importance).apply {
                description = CHANNEL_DESC
                enableVibration(true)
            }
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    /**
     * Posts a real Android system notification on the device status bar / lockscreen
     */
    fun postDueAlertNotification(
        context: Context,
        notificationId: Int,
        title: String,
        message: String,
        bigText: String? = null
    ): Boolean {
        createNotificationChannel(context)

        // Check Android 13+ POST_NOTIFICATIONS permission
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(context, android.Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED
            ) {
                return false
            }
        }

        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val builder = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(bigText ?: message))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setDefaults(NotificationCompat.DEFAULT_ALL)

        return try {
            NotificationManagerCompat.from(context).notify(notificationId, builder.build())
            true
        } catch (e: SecurityException) {
            false
        } catch (e: Exception) {
            false
        }
    }

    /**
     * Helper to open the device Email client with a pre-filled Khatabook ledger statement or payment reminder
     */
    fun sendEmailStatement(
        context: Context,
        recipientEmail: String,
        merchantBusiness: String,
        customerName: String,
        amountDue: Double,
        upiId: String,
        customNote: String = ""
    ) {
        val subject = "ખાતાવહી હિસાબ યાદ - $merchantBusiness તરફથી"
        val body = buildString {
            append("નમસ્તે $customerName,\n\n")
            append("તમારો $merchantBusiness સાથેનો ચાલુ હિસાબ નીચે મુજબ છે:\n")
            append("બાકી ઉઘરાણી રકમ: ₹${String.format(Locale.US, "%,.2f", amountDue)}\n\n")
            if (upiId.isNotBlank()) {
                append("ઓનલાઇન ચુકવણી માટે Google Pay / PhonePe / Paytm UPI ID:\n")
                append("$upiId\n\n")
            }
            if (customNote.isNotBlank()) {
                append("વિગત: $customNote\n\n")
            }
            append("આ હિસાબ 'ઉઘરાણી (Ugharani)' ડિજિટલ ખાતાવહી દ્વારા જનરેટ કરવામાં આવેલ છે.\n")
            append("ધન્યવાદ,\n")
            append(merchantBusiness)
        }

        val intent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:")
            putExtra(Intent.EXTRA_EMAIL, arrayOf(recipientEmail))
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, body)
        }

        try {
            val chooser = Intent.createChooser(intent, "ઈમેઇલ એપ્લિકેશન પસંદ કરો")
            context.startActivity(chooser)
        } catch (e: Exception) {
            // Fallback general send intent
            val fallback = Intent(Intent.ACTION_SEND).apply {
                type = "message/rfc822"
                putExtra(Intent.EXTRA_EMAIL, arrayOf(recipientEmail))
                putExtra(Intent.EXTRA_SUBJECT, subject)
                putExtra(Intent.EXTRA_TEXT, body)
            }
            try {
                context.startActivity(Intent.createChooser(fallback, "ઈમેઇલ મોકલો"))
            } catch (fe: Exception) {
                // Ignore or handle in caller
            }
        }
    }

    /**
     * Sends a daily Khatabook summary report email to the merchant himself
     */
    fun sendMerchantDailySummaryEmail(
        context: Context,
        merchantEmail: String,
        merchantBusiness: String,
        totalGet: Double,
        totalGive: Double,
        netBalance: Double,
        pendingCustomersCount: Int
    ) {
        val subject = "દૈનિક ખાતાવહી રિપોર્ટ - $merchantBusiness"
        val body = buildString {
            append("પ્રિય વેપારીશ્રી,\n\n")
            append("તમારી પેઢી '$merchantBusiness' નો તાજો ખાતાવહી રિપોર્ટ:\n\n")
            append("• તમારે લેવાના (You Will Get): ₹${String.format(Locale.US, "%,.2f", totalGet)}\n")
            append("• તમારે આપવાના (You Will Give): ₹${String.format(Locale.US, "%,.2f", totalGive)}\n")
            append("• નેટ બેલેન્સ (Net Balance): ₹${String.format(Locale.US, "%,.2f", netBalance)}\n")
            append("• બાકી ગ્રાહકોની સંખ્યા: $pendingCustomersCount\n\n")
            append("આ રિપોર્ટ સુરક્ષિત રીતે Firebase & Local Storage માં અપડેટ થયેલ છે.\n")
            append("ઉઘરાણી Khatabook App\n")
        }

        val intent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:")
            putExtra(Intent.EXTRA_EMAIL, arrayOf(merchantEmail))
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, body)
        }

        try {
            context.startActivity(Intent.createChooser(intent, "ઈમેઇલ રિપોર્ટ મોકલો"))
        } catch (e: Exception) {
            // Ignore
        }
    }
}
