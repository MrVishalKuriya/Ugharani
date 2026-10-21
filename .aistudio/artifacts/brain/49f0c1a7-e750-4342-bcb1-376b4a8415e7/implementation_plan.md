# Ugharani Web — Modular Feature-Based React + Vite Architecture

Convert the Ugharani digital ledger into a modern, high-performance web application built with React, Vite, TypeScript, and Tailwind CSS. The web app features a modular feature-based architecture (`src/features/*`), Google Keep-inspired minimalist design, live QR camera/photo scanner, and bi-directional Firebase Firestore synchronization with local IndexedDB offline storage.

### User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural and product choices were confirmed in Phase 1:
> - **Web Framework & Toolchain**: React 19 / 18 + Vite, TypeScript, Tailwind CSS, and Lucide React icons. Configured for fast HMR and compatible with `pnpm` and `npm`.
> - **Architecture Pattern**: Modular feature-based structure with isolated domains (`auth`, `customers`, `dues`, `payments`, `qr-scanner`, `billing`, `settings`), each maintaining its own `components/`, `hooks/`, `api/`, and `types/`.
> - **Data & Sync Layer**: Firebase Firestore and Firebase Authentication with persistent IndexedDB offline-first local storage, ensuring zero downtime and offline ledger access.

- **Confirmed Decision 1**: Keep the Google Keep-styled minimalist card aesthetic (Google Blue `#1A73E8`, Google Green `#1E8E3E`, Google Red `#D93025`, subtle pastel tints, and clean borders `#DADCE0`).
- **Confirmed Decision 2**: Port the full suite of merchant tools: Customer credit directory, Khatabook dual summary, UPI QR dynamic generator, live camera QR scanner (via HTML5 QR/ZXing), and UTR audit hub.
- **Confirmed Decision 3**: Preserve multilingual localization in Gujarati (ગુજરાતી), Hindi (हिंदी), and English with 1-tap switching.

---

### 1. Overview & Core Concept

- **What It Does**:
  - Delivers a lightning-fast, mobile-responsive web application for retail and wholesale merchants to manage credit books, verify incoming UPI payments, scan payment QR codes via webcam/mobile camera or image uploads, and send instant WhatsApp collection reminders.
- **Target Audience / Persona**:
  - Indian shopkeepers, wholesale distributors, and micro-business merchants who access their accounting books across desktop browsers, tablets, and mobile web.
- **Key Value**:
  - Cross-platform web access with instantaneous startup, offline-first reliability via IndexedDB, and automatic cloud backup to Google Cloud Firestore without vendor lock-in.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Instant Web Launch & Auto-Authentication**:
     - User opens the web app and is automatically authenticated with their primary Google account or persisted local merchant profile.
     - A subtle status badge in the top bar indicates active cloud sync status (`✓ Cloud Synced`).
  2. **Khatabook Ledger View**:
     - Dual summary cards: "તમારે લેવાના (You Will Get)" in Google Red and "તમારે આપવાના (You Will Give)" in Google Green with net balance computation.
     - Search and filter pills (All, You'll Get, You'll Give, Settled) with sub-millisecond client filtering.
     - Party rows with contact badges, 1-tap WhatsApp reminder link generation, and direct phone dialer triggers.
  3. **Live Web QR Code Scanner & Payment Verification**:
     - Clean Material 3 Floating Action Button (FAB) at the bottom-right triggering the QR scanner modal.
     - Web camera stream with automated video frame capture and ZXing QR decoding.
     - Fallback file drag-and-drop / screenshot upload for payment receipts.
     - Instant verification card extracting NPCI UPI parameters (`pa`, `pn`, `am`, `tr`, `tn`) and recording payment to the customer ledger in 1-tap.
  4. **Multi-Account Switcher & Settings**:
     - Google Workspace-style profile popover to switch merchant ledgers, download local JSON backups, or toggle light/dark modes.

- **Visual Identity & Theme**:
  - *Aesthetic*: Google Keep Minimalist with crisp borders and subtle pastel backgrounds.
  - *Color Palette*:
    - Primary: Google Blue (`#1A73E8`, Dark: `#8AB4F8`)
    - Credit / Gain: Google Green (`#1E8E3E`, Dark: `#81C995`)
    - Due / Debit: Google Red (`#D93025`, Dark: `#F28B82`)
    - Warning / Pending: Google Yellow (`#F9AB00`, Dark: `#FDD663`)
    - Surfaces: Clean White (`#FFFFFF`, Dark: `#1E1F20`), Neutral Gray (`#F8F9FA`, Dark: `#131314`)
    - Outlines: `#DADCE0` (Dark: `#444746`)
  - *Typography*: Inter / Roboto sans-serif hierarchy with bold currency amounts (`₹`) and Gujarati script support.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Modular Feature-Based Directory Structure**:
  - *Chosen Approach*: Group code by business domain (`features/customers`, `features/dues`, `features/payments`, etc.) rather than technical role (`components`, `hooks`, `pages`).
  - *Why*: High cohesion, zero circular dependencies, effortless scaling, and rapid navigation across merchant capabilities.
- **Decision 2: Web QR Scanner with HTML5 Video + ZXing**:
  - *Chosen Approach*: Implement a lightweight browser-native camera scanner using `navigator.mediaDevices.getUserMedia` feeding video frames into `@zxing/library`, plus a `<input type="file" accept="image/*">` fallback for payment screenshots.
  - *Why*: Zero native app requirements; works identically across mobile browsers (Chrome, Safari, Firefox) and desktop laptops.
- **Decision 3: Offline-First Hybrid Storage (IndexedDB + Firebase)**:
  - *Chosen Approach*: Store all customer records, dues, and payments in browser-local IndexedDB (via `idb` or Dexie-style repository). Asynchronously push and pull changes to Firebase Firestore when online.
  - *Why*: Instant UI response times even on poor 2G/3G mobile networks with complete cloud resilience.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        WEB APPLICATION SHELL                           │
│     TopNavbar (Brand, Sync Badge, Google Account Switcher, Lang)      │
│     ├── Tab 0: Features / Customers (Khatabook Directory & Notes)      │
│     ├── Tab 1: Features / Dues (Credit Ledger & WhatsApp Reminders)    │
│     ├── Tab 2: Features / Payments (UTR Audit & NPCI Lab)              │
│     ├── Tab 3: Features / Billing (Reports & Daily Collection)         │
│     └── FloatingActionButton: Features / QR Scanner (CameraX/ZXing)    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       MODULAR FEATURE DOMAINS                          │
│                                                                        │
│   src/features/auth/         src/features/customers/                   │
│   ├── components/            ├── components/                           │
│   ├── hooks/useAuth          ├── hooks/useCustomers                    │
│   ├── api/authService        ├── api/customerRepository                │
│   └── types/                 └── types/                                │
│                                                                        │
│   src/features/dues/         src/features/payments/                    │
│   ├── components/            ├── components/                           │
│   ├── hooks/useDues          ├── hooks/usePaymentVerification          │
│   ├── api/dueRepository      ├── api/upiManager                        │
│   └── types/                 └── types/                                │
│                                                                        │
│   src/features/qr-scanner/   src/features/billing/                     │
│   ├── components/            ├── components/                           │
│   ├── hooks/useQrScanner     ├── hooks/useBillingMetrics               │
│   └── api/zxingScanner       └── types/                                │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
┌───────────────────────────────────────┐   ┌────────────────────────────┐
│      LOCAL OFFLINE DATA STORE         │   │   CLOUD PERSISTENCE (OPT)  │
│  IndexedDB / LocalStorage Repository  │   │  Firebase Firestore SDK    │
│  • users                              │   │  • users/{uid}/customers   │
│  • customers                          │   │  • users/{uid}/dues        │
│  • dues & transactions                │   │  • users/{uid}/payments    │
│  • payment_records                    │   │  • users/{uid}/profile     │
└───────────────────────────────────────┘   └────────────────────────────┘
```

#### Directory Layout Specification:

```
src/
├── features/
│   ├── auth/
│   │   ├── components/ (GoogleSignInButton, AccountSwitcherModal, UserAvatar)
│   │   ├── hooks/ (useAuth, useGoogleSignIn)
│   │   ├── api/ (authService, firebaseAuth)
│   │   ├── types/ (UserAccount, AuthState)
│   │   └── index.ts
│   ├── customers/
│   │   ├── components/ (CustomerList, CustomerCard, CustomerDetailModal, AddCustomerDialog)
│   │   ├── hooks/ (useCustomers, useCustomerBalance)
│   │   ├── api/ (customerRepository, customerFirestore)
│   │   ├── types/ (Customer, CustomerFilter)
│   │   └── index.ts
│   ├── dues/
│   │   ├── components/ (DuesLedger, DueItemCard, AddDueModal, DuesFilterChips)
│   │   ├── hooks/ (useDues, useDueCalculations)
│   │   ├── api/ (dueRepository, dueFirestore)
│   │   ├── types/ (Due, DueStatus)
│   │   └── index.ts
│   ├── payments/
│   │   ├── components/ (CheckPaymentHub, UtrLookupSection, FailedTxnsSection, QrLabSection, PaymentVerificationModal)
│   │   ├── hooks/ (usePaymentVerification, useUtrLookup)
│   │   ├── api/ (paymentRepository, upiManager)
│   │   ├── types/ (PaymentRecord, PaymentVerificationStatus)
│   │   └── index.ts
│   ├── qr-scanner/
│   │   ├── components/ (QrScannerModal, CameraViewfinder, PhotoPickerScanner, ScanPaymentFab)
│   │   ├── hooks/ (useQrScanner, useCamera)
│   │   ├── api/ (zxingScanner, upiParser)
│   │   ├── types/ (UpiPaymentData, QrValidationResult)
│   │   └── index.ts
│   ├── billing/
│   │   ├── components/ (BillingReport, KhatabookSummaryCards, NetBalanceChart)
│   │   ├── hooks/ (useKhatabookSummary)
│   │   ├── types/ (KhatabookSummary, Metrics)
│   │   └── index.ts
│   └── settings/
│       ├── components/ (BusinessProfileSettings, ThemeSelector, LanguageSelector)
│       ├── hooks/ (useTheme, useLanguage)
│       └── index.ts
├── shared/
│   ├── components/ (Layout, TopNavbar, BottomTabBar, FloatingActionButton, Modal, Button, Input, Badge)
│   ├── hooks/ (useOfflineStorage, useDebounce, useVibration)
│   ├── lib/ (firebase, zxing, db/indexedDb)
│   ├── utils/ (formatters, npciUpiValidator, localeStrings)
│   └── types/ (global types)
├── App.tsx
└── main.tsx
```

#### Key Implementation Steps:
1. **Toolchain & Dependencies Setup**:
   - Create `package.json` with React, Vite, TypeScript, Tailwind CSS, `@zxing/library`, `lucide-react`, and `firebase`.
   - Setup `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, and `postcss.config.js`.
2. **Core Shared Layer**:
   - Implement `shared/lib/db/indexedDb.ts` for offline persistence of customers, dues, and payment records.
   - Implement `shared/utils/npciUpiValidator.ts` and `shared/utils/localeStrings.ts` (Gujarati, Hindi, English).
3. **Feature Domains**:
   - `features/auth`: Google sign-in and client profile switcher.
   - `features/customers`: Party directory, balance calculations, and WhatsApp reminders.
   - `features/dues`: Itemized debt entries, due date tracking, and settlement actions.
   - `features/payments`: UTR lookup, verification statuses, and tamper detection.
   - `features/qr-scanner`: HTML5 camera viewfinder, live ZXing stream decoding, screenshot image upload, and verification dialog.
   - `features/billing`: Dual summary cards, reports, and transaction charts.
4. **Build Verification**:
   - Verify zero TypeScript compiler errors and test standard production build (`npm run build`).
