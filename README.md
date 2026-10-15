# ઉઘરાણી (Ugharani) — Digital Khata & Payment Tracker

[![Android Build](https://img.shields.io/badge/Platform-Android-3DDC84.svg?style=flat&logo=android)](https://www.android.com/)
[![Kotlin](https://img.shields.io/badge/Kotlin-2.2.10-7F52FF.svg?style=flat&logo=kotlin)](https://kotlinlang.org/)
[![Jetpack Compose](https://img.shields.io/badge/UI-Jetpack%20Compose%20Material%203-4285F4.svg?style=flat&logo=jetpackcompose)](https://developer.android.com/jetpack/compose)
[![Firebase](https://img.shields.io/badge/Cloud-Firebase%20Firestore%20%26%20Auth-FFCA28.svg?style=flat&logo=firebase)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

**ઉઘરાણી (Ugharani)** is a modern, high-performance Android application built with **Jetpack Compose (Material 3)**, designed for Indian retail merchants, wholesalers, and textile businesses (Khatabook / OkCredit style). It enables shopkeepers to track customer dues, send automated WhatsApp payment reminders, generate dynamic UPI QR codes, verify UTR payments, and back up data securely to Firebase Cloud Firestore.

---

## ✨ Key Features

### 1. 🔐 Multi-Tenant Isolated Ledgers & Google Sign-In
- **Google Sign-In**: Integrated via Google Credential Manager and Firebase Authentication.
- **Multi-Client Isolation**: Switch between multiple merchant profiles or branches seamlessly with 100% data isolation per user.
- **Instant 1-Tap Access**: Preset verified accounts (Vishal Patel & Rajesh Shah) for testing and offline demo workflows.

### 2. 📒 Khatabook-Style Digital Ledger
- **You Will Get (લેવાના) vs. You Will Give (આપવાના)**: Real-time balance calculations with color-coded transactions.
- **Customer Directory**: Add, search, edit, and organize party profiles with phone numbers, WhatsApp links, and credit history.
- **Itemized Billing**: Attach invoice/bill numbers, payment due dates, and custom notes to every due.

### 3. 💳 Dynamic UPI QR & Payment Verification
- **Dynamic UPI QR Code**: Instantly generates NPCI-compliant UPI QR codes embedding merchant VPA, customer name, transaction reference, and exact amount.
- **Direct UPI App Launch**: Deep-link launch into Google Pay, PhonePe, Paytm, BHIM, or any installed UPI app.
- **UTR Lookup & Audit**: Search payments by 12-digit UTR/Bank Reference numbers and verify transaction statuses (`VERIFIED_RECEIVED`, `CLAIMED_UNCONFIRMED`, `FAILED_BOUNCED`).

### 4. 📲 WhatsApp Reminders & Multilingual Statements
- **Instant WhatsApp Reminders**: Pre-formatted polite Gujarati, Hindi, and English collection messages with customer name, amount, due date, and payment link.
- **Email Statements**: Trigger account statement notifications directly to customer emails.

### 5. ☁️ Firebase Cloud Sync & Offline-First Architecture
- **Offline-First Room DB**: Fully functional offline; all data stored in local SQLite via Room 2.7.0.
- **Firestore Auto-Sync**: Background bi-directional sync to Cloud Firestore under secured per-user document hierarchies (`users/{userId}/...`).
- **Data Protection**: Security rules prevent cross-tenant data leakage.

### 6. 🎨 Material 3 Design System & Localization
- **Adaptive Dark / Light Mode**: Dynamic color schemes with smooth theme toggling.
- **Multilingual Support**: Full UI strings in **ગુજરાતી (Gujarati)**, **हिंदी (Hindi)**, and **English**.

---

## 🏗️ Architecture

The app follows Google's recommended **Modern Android Architecture (MVVM + Repository Pattern)**:

```mermaid
graph TD
    UI[Jetpack Compose UI & Screens] --> VM[UgharaniViewModel]
    VM --> Repo[UgharaniRepository]
    VM --> Auth[AuthManager - Google Credential Manager]
    VM --> Theme[ThemeManager]
    Repo --> Room[Local Room Database 2.7.0]
    Repo --> Cloud[Firebase Firestore Manager]
    Repo --> UPI[UpiManager & QR Generator]
    Cloud --> Firebase[Cloud Firestore]
    Auth --> FireAuth[Firebase Authentication]
```

### Module Structure
```
app/src/main/java/com/example/
├── MainActivity.kt               # Navigation hub, top app bar, and bottom tabs
├── auth/                         # Authentication & Google Credential Manager
│   ├── AuthManager.kt
│   ├── DemoAccounts.kt
│   └── UserAccount.kt
├── data/                         # Local database & repository
│   ├── AppDatabase.kt            # Room Database
│   ├── daos/                     # Data Access Objects (Customer, Due, Payment, Profile)
│   ├── entities/                 # Room Entities
│   ├── models/                   # Complex Ledger models
│   └── repository/               # UgharaniRepository
├── firebase/                     # Cloud Firestore integration
│   └── FirestoreManager.kt
├── notification/                 # WhatsApp & Email notification helpers
│   └── NotificationHelper.kt
├── ui/
│   ├── components/               # Dialogs, Badges, UPI QR Modal, Notification Sheet
│   ├── screens/                  # Customers, Dues, CheckPayment, BillingReport, Settings, Login
│   ├── strings/                  # Gujarati / Hindi / English LocaleStrings
│   └── theme/                    # Material 3 Color scheme, Typography, ThemeManager
├── upi/                          # UPI URI Parser, Validator & QR code engine
│   └── UpiManager.kt
└── viewmodel/                    # UgharaniViewModel
```

---

## 🚀 Getting Started

### Prerequisites
- **Android Studio** (Koala / Ladybug or newer)
- **JDK 17 or JDK 21**
- **Android SDK Platform 36** (Min SDK 24)

### Clone & Build
```bash
git clone https://github.com/MrVishalKuriya/Ugharani.git
cd Ugharani
```

### Run Unit Tests
```bash
./gradlew testDebugUnitTest
```

### Build Debug APK
```bash
./gradlew assembleDebug
```

---

## 🧪 Testing

The project includes Robolectric and unit tests covering:
- Khatabook summary calculations (Net Balance, You Will Get / Give totals).
- UPI QR validation and tamper detection.
- Database migrations and tenant data isolation.

---

## 📄 License
This project is licensed under the Apache License 2.0.
