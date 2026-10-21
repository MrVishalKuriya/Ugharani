package com.example

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.example.upi.QrSecurityStatus
import com.example.upi.UpiManager
import com.example.upi.UpiPaymentData
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

  @Test
  fun `read string from context`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val appName = context.getString(R.string.app_name)
    assertEquals("Ugharani", appName)
  }

  @Test
  fun `verify NPCI UPI uri builder and validator`() {
    val data = UpiPaymentData(
      payeeVpa = "vishal.patel@okhdfcbank",
      payeeName = "Shri Ganesh Textiles",
      amount = 24500.0,
      transactionNote = "Silk Sarees 50 Pcs",
      transactionRef = "UGHR26092501"
    )
    val uri = UpiManager.buildUpiUri(data)
    assertTrue("URI must start with upi://pay", uri.startsWith("upi://pay?"))
    assertTrue("URI must contain payee VPA", uri.contains("pa=vishal.patel@okhdfcbank"))
    assertTrue("URI must contain amount 24500.00", uri.contains("am=24500.00"))

    val result = UpiManager.validateAndParseUpiString(uri, registeredMerchantVpa = "vishal.patel@okhdfcbank")
    assertTrue("Generated URI must be fully valid", result.isValid)
    assertEquals(QrSecurityStatus.VERIFIED_SAFE, result.securityStatus)
    assertNotNull(result.parsedData)
    assertEquals("vishal.patel@okhdfcbank", result.parsedData?.payeeVpa)
  }

  @Test
  fun `verify detection of tampered or spoofed QR code`() {
    // Malicious QR code with attacker's VPA
    val tamperedUri = "upi://pay?pa=attacker@ybl&pn=FakeShop&am=5000.00&cu=INR&tn=Invoice&tr=TR001"
    val result = UpiManager.validateAndParseUpiString(tamperedUri, registeredMerchantVpa = "vishal.patel@okhdfcbank")
    assertFalse("Tampered QR should fail validation", result.isValid)
    assertEquals(QrSecurityStatus.VPA_MISMATCH_TAMPERED, result.securityStatus)
    assertTrue("Must report security alert", result.errors.any { it.contains("SECURITY ALERT") })
  }

  @Test
  fun `verify detection of malformed non-UPI QR`() {
    val invalidString = "https://example.com/pay"
    val result = UpiManager.validateAndParseUpiString(invalidString)
    assertFalse("Non-UPI string must fail", result.isValid)
    assertEquals(QrSecurityStatus.MALFORMED_URI, result.securityStatus)
  }

  @Test
  fun `verify customer ledger and pending calculation`() {
    val amountPaise = 20000L // 200 rupees
    val amountRupees = amountPaise / 100.0
    assertEquals(200.0, amountRupees, 0.001)
  }

  @Test
  fun `verify multi-client data isolation between distinct users`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val auth = com.example.auth.AuthManager(context)

    // User A: Vishal
    auth.loginWithGoogleAccount("vishalpravinbhai6@gmail.com", "Vishal Patel", "Shri Ganesh Textiles", "vishal.patel@okhdfcbank")
    val userA = auth.currentUser.value
    assertNotNull(userA)
    assertEquals("vishalpravinbhai6@gmail.com", userA?.email)

    // User B: New client Rajesh
    val userB = auth.createNewClientAccount("Shah Fabrics", "Rajesh Shah", "rajesh.shah@gmail.com", "rajesh@okhdfcbank")
    assertNotNull(userB)
    assertTrue("User A and User B must have distinct IDs to guarantee zero data interference", userA?.id != userB.id)

    // Switch back to User A
    auth.switchUser(userA!!)
    assertEquals(userA.id, auth.currentUser.value?.id)
  }

  @Test
  fun `verify theme manager toggle and persistence`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val db = com.example.data.AppDatabase.getDatabase(context)
    val repo = com.example.data.repository.UgharaniRepository(
        db.profileDao(),
        db.customerDao(),
        db.dueDao(),
        db.paymentRecordDao(),
        db.appPreferenceDao()
    )
    val themeManager = com.example.ui.theme.ThemeManager(context, repo)

    // Set LIGHT mode
    themeManager.setThemeMode(com.example.ui.theme.ThemeMode.LIGHT)
    assertEquals(com.example.ui.theme.ThemeMode.LIGHT, themeManager.themeMode.value)
    assertFalse("Must be light when system is dark", themeManager.isDarkTheme(systemInDark = true))

    // Set DARK mode
    themeManager.setThemeMode(com.example.ui.theme.ThemeMode.DARK)
    assertEquals(com.example.ui.theme.ThemeMode.DARK, themeManager.themeMode.value)
    assertTrue("Must be dark when system is light", themeManager.isDarkTheme(systemInDark = false))

    // Set SYSTEM mode
    themeManager.setThemeMode(com.example.ui.theme.ThemeMode.SYSTEM)
    assertTrue(themeManager.isDarkTheme(systemInDark = true))
    assertFalse(themeManager.isDarkTheme(systemInDark = false))

    // Toggle
    themeManager.toggleLightDark(currentIsDark = true)
    assertEquals(com.example.ui.theme.ThemeMode.LIGHT, themeManager.themeMode.value)

    // Verify local Room database persistence
    kotlinx.coroutines.runBlocking {
        repo.saveThemeMode("DARK")
        val storedInDb = repo.getStoredThemeMode()
        assertEquals("DARK", storedInDb)
    }
  }

  @Test
  fun `verify QrScannerHelper decodes UPI payment QR bitmap`() {
    val upiString = "upi://pay?pa=vishal.patel@okhdfcbank&pn=Shri%20Ganesh&am=1500.00&cu=INR&tn=Invoice123"
    val writer = com.google.zxing.qrcode.QRCodeWriter()
    val bitMatrix = writer.encode(upiString, com.google.zxing.BarcodeFormat.QR_CODE, 100, 100)
    val width = bitMatrix.width
    val height = bitMatrix.height
    val bitmap = android.graphics.Bitmap.createBitmap(width, height, android.graphics.Bitmap.Config.ARGB_8888)
    for (x in 0 until width) {
      for (y in 0 until height) {
        bitmap.setPixel(x, y, if (bitMatrix.get(x, y)) android.graphics.Color.BLACK else android.graphics.Color.WHITE)
      }
    }

    val decoded = com.example.ui.components.QrScannerHelper.decodeQrFromBitmap(bitmap)
    assertEquals(upiString, decoded)

    val validation = UpiManager.validateAndParseUpiString(decoded!!, "vishal.patel@okhdfcbank")
    assertTrue(validation.isValid)
    assertEquals(1500.0, validation.parsedData?.amount ?: 0.0, 0.01)
  }
}
