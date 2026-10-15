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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.auth.UserAccount
import com.example.data.entities.DueEntity
import com.example.notification.NotificationHelper
import com.example.viewmodel.KhatabookSummary
import java.util.Locale

data class HomeNotificationItem(
    val id: String,
    val title: String,
    val description: String,
    val timeLabel: String,
    val type: NotificationType, // OVERDUE, TODAY, PAYMENT, SYSTEM
    val due: DueEntity? = null
)

enum class NotificationType {
    OVERDUE,
    TODAY,
    PAYMENT,
    SYSTEM
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeNotificationSheet(
    currentUser: UserAccount?,
    summary: KhatabookSummary,
    dues: List<DueEntity>,
    onDismiss: () -> Unit,
    onSelectDue: (DueEntity) -> Unit
) {
    val context = LocalContext.current
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    val overdueDues = dues.filter { it.status == "overdue" || it.status == "failed_retrying" }
    val pendingDues = dues.filter { it.status == "pending" }
    val paidDues = dues.filter { it.status == "paid" }.take(3)

    // Construct notification items
    val notificationList = mutableListOf<HomeNotificationItem>()

    if (overdueDues.isNotEmpty()) {
        val totalOverdue = overdueDues.sumOf { it.amountInRupees }
        notificationList.add(
            HomeNotificationItem(
                id = "alert_overdue",
                title = "⚠️ મુદત પૂરી થયેલ ઉઘરાણી એલર્ટ",
                description = "${overdueDues.size} ગ્રાહકોની ચૂકવણી મુદત વીતી ગઈ છે (કુલ બાકી: ₹${String.format(Locale.US, "%,.0f", totalOverdue)})",
                timeLabel = "તાત્કાલિક પગલાં લો",
                type = NotificationType.OVERDUE,
                due = overdueDues.firstOrNull()
            )
        )
    }

    if (pendingDues.isNotEmpty()) {
        val totalPending = pendingDues.sumOf { it.amountInRupees }
        notificationList.add(
            HomeNotificationItem(
                id = "alert_today",
                title = "📅 આજની સક્રિય ઉઘરાણી",
                description = "${pendingDues.size} ગ્રાહકો પાસેથી ₹${String.format(Locale.US, "%,.0f", totalPending)} કલેક્ટ કરવાના બાકી છે.",
                timeLabel = "આજે",
                type = NotificationType.TODAY,
                due = pendingDues.firstOrNull()
            )
        )
    }

    paidDues.forEach { due ->
        notificationList.add(
            HomeNotificationItem(
                id = "paid_${due.id}",
                title = "✅ ચુકવણી જમા થઈ",
                description = "${due.customerName} દ્વારા ₹${String.format(Locale.US, "%,.0f", due.amountInRupees)} સફળતાપૂર્વક ચૂકવાયા.",
                timeLabel = due.dueDate,
                type = NotificationType.PAYMENT,
                due = due
            )
        )
    }

    notificationList.add(
        HomeNotificationItem(
            id = "sys_mail",
            title = "📧 દૈનિક ઈમેઇલ સ્ટેટમેન્ટ તૈયાર છે",
            description = "તમારી પેઢી '${currentUser?.businessName ?: "વેપાર"}' નો સંક્ષિપ્ત દૈનિક હિસાબ તમારા Gmail પર મોકલવા માટે તૈયાર છે.",
            timeLabel = "તાજું",
            type = NotificationType.SYSTEM
        )
    )

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 12.dp)
        ) {
            // Header Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .background(MaterialTheme.colorScheme.primaryContainer, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.NotificationsActive,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "હોમ સ્ક્રીન નોટિફિકેશન (Alerts)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "${notificationList.size} મહત્વપૂર્ણ એલર્ટ્સ અને યાદ",
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                IconButton(onClick = onDismiss) {
                    Icon(Icons.Default.Close, contentDescription = "Close", tint = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Fast Actions Bar: Trigger Phone Status Bar Push + Send Mail
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Button(
                    onClick = {
                        val posted = NotificationHelper.postDueAlertNotification(
                            context = context,
                            notificationId = 101,
                            title = "ઉઘરાણી (Ugharani): દૈનિક કલેક્શન યાદ",
                            message = "${pendingDues.size + overdueDues.size} ગ્રાહકો પાસેથી ₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGet)} લેવાના બાકી છે.",
                            bigText = "તમારી પેઢી '${currentUser?.businessName ?: "વેપાર"}' ની આજની ઉઘરાણી: તમારે લેવાના ₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGet)}, આપવાના ₹${String.format(Locale.US, "%,.0f", summary.totalYouWillGive)}. તાત્કાલિક યાદ મોકલવા એપ ખોલો."
                        )
                        if (posted) {
                            Toast.makeText(context, "મોબાઇલ સ્ક્રીન પર નોટિફિકેશન મોકલી દેવાઈ!", Toast.LENGTH_SHORT).show()
                        } else {
                            Toast.makeText(context, "નોટિફિકેશન સેટ થઈ ગઈ છે", Toast.LENGTH_SHORT).show()
                        }
                    },
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
                ) {
                    Icon(Icons.Default.Notifications, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("સ્ક્રીન નોટિફિકેશન", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                OutlinedButton(
                    onClick = {
                        val email = currentUser?.email ?: "vishalpravinbhai6@gmail.com"
                        NotificationHelper.sendMerchantDailySummaryEmail(
                            context = context,
                            merchantEmail = email,
                            merchantBusiness = currentUser?.businessName ?: "શ્રી ગણેશ ટેક્સટાઇલ્સ",
                            totalGet = summary.totalYouWillGet,
                            totalGive = summary.totalYouWillGive,
                            netBalance = summary.netBalance,
                            pendingCustomersCount = summary.getCustomersCount
                        )
                    },
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Icon(Icons.Default.Email, contentDescription = null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("ઈમેઇલ રિપોર્ટ", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Notifications List
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth().height(340.dp)
            ) {
                items(notificationList, key = { it.id }) { item ->
                    val (iconTint, bgContainer) = when (item.type) {
                        NotificationType.OVERDUE -> Color(0xFFEF4444) to Color(0xFFEF4444).copy(alpha = 0.15f)
                        NotificationType.TODAY -> Color(0xFFF59E0B) to Color(0xFFF59E0B).copy(alpha = 0.15f)
                        NotificationType.PAYMENT -> Color(0xFF10B981) to Color(0xFF10B981).copy(alpha = 0.15f)
                        NotificationType.SYSTEM -> MaterialTheme.colorScheme.primary to MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)
                    }

                    Card(
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)),
                        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                if (item.due != null) {
                                    onSelectDue(item.due)
                                    onDismiss()
                                } else if (item.type == NotificationType.SYSTEM) {
                                    val email = currentUser?.email ?: "vishalpravinbhai6@gmail.com"
                                    NotificationHelper.sendMerchantDailySummaryEmail(
                                        context = context,
                                        merchantEmail = email,
                                        merchantBusiness = currentUser?.businessName ?: "વેપાર",
                                        totalGet = summary.totalYouWillGet,
                                        totalGive = summary.totalYouWillGive,
                                        netBalance = summary.netBalance,
                                        pendingCustomersCount = summary.getCustomersCount
                                    )
                                }
                            }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .background(bgContainer, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = when (item.type) {
                                        NotificationType.OVERDUE -> Icons.Default.Warning
                                        NotificationType.TODAY -> Icons.Default.Notifications
                                        NotificationType.PAYMENT -> Icons.Default.CheckCircle
                                        NotificationType.SYSTEM -> Icons.Default.Email
                                    },
                                    contentDescription = null,
                                    tint = iconTint,
                                    modifier = Modifier.size(18.dp)
                                )
                            }

                            Spacer(modifier = Modifier.width(10.dp))

                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(
                                        text = item.title,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = item.timeLabel,
                                        fontSize = 10.sp,
                                        color = iconTint,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                                Spacer(modifier = Modifier.height(2.dp))
                                Text(
                                    text = item.description,
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    lineHeight = 15.sp
                                )
                            }

                            Spacer(modifier = Modifier.width(6.dp))
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = "View",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}
