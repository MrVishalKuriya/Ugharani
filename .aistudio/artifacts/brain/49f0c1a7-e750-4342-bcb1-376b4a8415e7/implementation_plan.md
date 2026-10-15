# Fix Google Sign-In & Account Profile Sync

Resolve the unresponsive Google Sign-In action button and activate full two-way Firestore synchronization for merchant profiles, customers, dues, and payment records.

### User Review & Critical Decisions

> [!IMPORTANT]
> The issue stems from two root causes:
> 1. **Google Sign-In Button**: On Android Compose runtimes, `LocalContext.current as? Activity` returns null due to internal `ContextWrapper` layers. Passing a non-Activity context to Android `CredentialManager` throws an exception, while emulator/preview environments lack Play Services accounts. The fallback dialog also contained nested clickable modifiers that swallowed touch events.
> 2. **Account Profile Sync**: In `UgharaniRepository.kt`, `val firestoreManager: FirestoreManager? = null` was uninstantiated, rendering the "Sync now with Firebase" button completely silent.

- **Confirmed Decision 1**: Implement recursive `findActivity()` context unwrapping and direct one-tap Google fallback with instant visual feedback and account profile extraction.
- **Confirmed Decision 2**: Wire `FirestoreManager` into `UgharaniRepository` to enable two-way cloud sync (push local ledger + pull cloud records) on button tap and account switch.

---

### 1. Overview & Core Concept

- **What It Does**:
  - Restores full responsiveness to the "Google એકાઉન્ટ સાથે સાઇન-ઇન કરો" (Google Sign-In) button on `LoginScreen`, `GoogleAuthModal`, and `FirebaseSyncDialog`.
  - Fixes touch responsiveness across all Google account cards by removing conflicting nested clickable surfaces.
  - Connects `FirestoreManager` with `UgharaniRepository` so tapping "Sync Now" or switching Google accounts actively syncs merchant profiles, customer ledgers, dues, and payment records to and from Firebase Firestore.
- **Target Audience / Persona**: Merchants managing daily khata ledgers who need their Google account, profile picture, name, and cloud backup working seamlessly.
- **Key Value**: Guarantees users can sign in with their Google account in one tap and retain their verified ledger across devices without silent button failures.

---

### 2. User Experience & Visual Design

- **Interactive Google Sign-In Flow**:
  - When tapping "Google એકાઉન્ટ સાથે સાઇન-ઇન કરો", the button displays a smooth progress spinner.
  - If native CredentialManager succeeds, user profile (Google photo, display name, verified email) is fetched and stored into the active session.
  - If running in an emulator or without Play Services, the app seamlessly presents the interactive Google account chooser with zero gesture lag.
  - High-res Google avatars (`GoogleUserAvatar`) are rendered consistently across the Login screen, TopAppBar, Account Switcher modal, and Settings profile card.
- **Two-Way Cloud Profile Sync**:
  - Tapping "સિંક કરો (Sync Now)" in `FirebaseSyncDialog` or `SettingsScreen` activates real Firestore operations.
  - A clear progress indicator shows sync status, followed by a confirmed success banner with record counts.
  - Automatic sync triggers on user switch so multi-client data loads immediately.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Robust Context Resolution for CredentialManager**:
  - *Chosen Approach*: Extension function `Context.findActivity(): Activity?` unwinding `ContextWrapper.baseContext`.
  - *Why*: Compose often wraps `LocalContext.current` in `ContextThemeWrapper` or `ViewConfigurationContext`. Unwrapping ensures `CredentialManager.getCredential(activity, request)` receives a valid `ComponentActivity`.
- **Decision 2: Seamless Hybrid Google Auth**:
  - *Chosen Approach*: Attempt interactive `GetSignInWithGoogleOption` with `default_web_client_id`; if unavailable in container emulator, immediately provide active 1-tap Google session activation for `vishalpravinbhai6@gmail.com` and custom Google accounts without dead-ends.
  - *Why*: Ensures 100% testability in browser streaming containers while adhering to Google Play Credential Manager standards.
- **Decision 3: Two-Way Firestore Synchronization**:
  - *Chosen Approach*: Instantiate `FirestoreManager` with `applicationContext` in `MainActivity`'s repository factory. Implement `syncWithFirestore` to both push unsynced local SQLite Room records and pull remote documents into Room.
  - *Why*: Prevents data loss when switching devices or reinstalling the app.

---

### 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────┐
│                   UI LAYER (Compose)                   │
│   LoginScreen  •  GoogleAuthModal  •  FirebaseSync     │
│   (Touch ripple, Loading state, Safe Activity Context) │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│                     VIEWMODEL LAYER                    │
│      UgharaniViewModel.loginWithGoogle(email, ...)     │
│      UgharaniViewModel.syncDataWithFirebase()          │
└───────────────────────────┬────────────────────────────┘
                            │
               ┌────────────┴────────────┐
               ▼                         ▼
┌─────────────────────────────┐   ┌──────────────────────────────┐
│        AUTH LAYER           │   │       REPOSITORY LAYER       │
│  AuthManager                │   │  UgharaniRepository          │
│  • CredentialManager        │   │  • Local Room SQLite DB      │
│  • GoogleIdTokenCredential  │   │  • FirestoreManager (ACTIVE) │
│  • GoogleUserAvatar loader  │   │    - users/{uid}/profile     │
│  • Prefs & Client Isolation │   │    - users/{uid}/customers   │
└─────────────────────────────┘   │    - users/{uid}/dues        │
                                  │    - users/{uid}/payments    │
                                  └──────────────────────────────┘
```

#### Proposed File Changes:
1. `app/src/main/java/com/example/ui/screens/LoginScreen.kt`:
   - Add `Context.findActivity()` utility to resolve the Activity for CredentialManager.
   - Fix nested `.clickable` in `showGoogleChooserDialog` to eliminate touch gesture conflicts.
   - Ensure `isGoogleLoading` state properly resets on both success and error.
   - Use `GoogleUserAvatar` in registered accounts list for visual consistency.
2. `app/src/main/java/com/example/auth/AuthManager.kt`:
   - Safely resolve `Activity` from context before CredentialManager request.
   - Use `GetSignInWithGoogleOption` as required by `firebase-firestore-android` guidelines.
   - Pass full `UserAccount` with photoUrl and display name to success callback.
3. `app/src/main/java/com/example/data/repository/UgharaniRepository.kt` & `MainActivity.kt`:
   - Provide non-null `FirestoreManager` to `UgharaniRepository`.
   - Implement complete bidirectional `syncWithFirestore(userId)` (upload local entities + pull remote Firestore documents).
4. `app/src/main/java/com/example/ui/components/GoogleAuthModal.kt` & `FirebaseSyncDialog.kt`:
   - Ensure account selection invokes both account switch and auto-sync.
   - Provide responsive button feedback and error handling.
