# ઉઘરાણી (Ugharani) — Smart Udhar, Digital Khata & Payment Recovery System

[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF.svg?style=flat&logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4.svg?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Realtime-3ECF8E.svg?style=flat&logo=supabase)](https://supabase.com/)
[![Live](https://img.shields.io/badge/Live-ugharani.vercel.app-0F766E.svg)](https://ugharani.vercel.app)

**ઉઘરાણી (Ugharani)** is a cloud-native, mobile-first FinTech web application built for Indian retail merchants, wholesalers, and textile businesses. It replaces paper *Bahi-Khata* notebooks with real-time double-entry ledgers, ERP GST invoicing, daily cashbook (*Aavak / Javak*), dynamic NPCI UPI QR payments, camera QR scanning, UTR verification, localized WhatsApp payment reminders, and live multi-device synchronization powered by **Supabase PostgreSQL**.

---

## ✨ Key Features

- **🔐 Google Sign-In & Multi-Account Isolation**: Seamless authentication, isolated per-merchant ledgers, and automatic local-to-cloud data migration (`migrateUserData`) on first login.
- **📒 Double-Entry Udhar / Jama Ledger (`/dues`)**: Track *તમારે લેવાના* (Receivable / GIVE) vs. *તમારે આપવાના* (Payable / GET) with real-time net balances, overdue filters, and reminders.
- **👥 Customers / Parties Directory (`/customers`)**: Manage customers & suppliers with contact import, credit limits, payment terms, statements, and **bidirectional Gujarati / Hindi / English transliteration**.
- **🧾 ERP GST Invoicing (`/invoices`)**: Create `SALE` and `PURCHASE` invoices with `JSONB` line items, tax calculations, partial/paid status tracking, custom branding (PRO), and print/PDF export.
- **💰 Daily Cashbook (`/cashbook`)**: Track daily *AAVAK* (In) and *JAVAK* (Out) split cleanly between Cash-in-Hand and Online/Bank modes with CSV export.
- **💳 Dynamic UPI QR, Scanner & UTR Hub (`/check-payment`)**: NPCI-compliant `upi://pay` QR codes, camera-based QR scanning (`@zxing/library`), payment receipt vouchers, and 12-digit UTR audit lookup.
- **📲 Localized WhatsApp Recovery & Alerts**: One-click polite reminders in **ગુજરાતી**, **हिन्दी**, and **English**, plus real-time cross-user phone-matched notifications (`user_notifications`).
- **☁️ Multi-Device Realtime Sync & Pro Plan**: 15-second background heartbeat, tab-focus wakeup, Supabase Realtime Postgres change subscriptions (`syncTick`), cloud backup snapshots (`backups`), daily analytics (`analytics_daily`), and activation codes (`UGHARANI_PRO`, `PRO2026`, `VIP2026`, `SURAT_TEXTILE`).
- **🧰 Business Tools Suite (`/tools`)**: Stock Book, Staff Book, Bulk Collection Queue, and Recycle Bin.

---

## 🏗️ Tech Stack & Architecture

- **Frontend:** React 18.3, TypeScript 5.7, Vite 6.1, Tailwind CSS 3.4, React Router 7, Lucide Icons
- **Backend / API:** Express 5 (Node.js), Zod validation, `ioredis`
- **Database & Cloud:** Supabase PostgreSQL (**9 tables**, 12+ indices, **Row Level Security**, Realtime replication)
- **QR & Media:** `@zxing/library` camera scanner, dynamic HTML5 Canvas QR
- **Deployment:** Vercel Global Edge CDN (`https://ugharani.vercel.app`)

### Feature Modules (`src/features/`)
| Module | Responsibility |
| :--- | :--- |
| `auth` | Google Sign-In, account switcher, session & 15s auto-sync hook |
| `customers` | Party CRUD, contact import, credit limits & statements |
| `dues` | Udhar/Jama ledger, filters, overdue badges & rollups |
| `invoices` | ERP GST Sale/Purchase invoices & printable views |
| `cashbook` | Daily Aavak/Javak register (Cash vs. Online) |
| `payments` | CheckPaymentHub, UTR verification & receipt vouchers |
| `qr-scanner` | Camera UPI QR scanner & floating scan action button |
| `billing` | Financial reports, CSV/Tally XML/PDF export & analytics |
| `subscription` | Pro Plan activation modal & sync controls |
| `settings` | Profile, UPI VPA, PIN lock, custom invoice branding & card |
| `tools` | Bulk Reminders, StockBook, StaffBook & Recycle Bin |
| `landing` | Public landing page, Privacy Policy & Terms of Service |

### Supabase PostgreSQL Schema (`supabase/schema.sql` & `supabase/migrations/`)
1. `profiles` — Merchant accounts, GSTIN, UPI VPA, Pro Plan tier & branding
2. `customers` — Party directory scoped to `profiles(id)`
3. `invoices` — GST billing with `JSONB line_items`
4. `dues` — Core `GIVE`/`GET` ledger entries with `CHECK (amount_in_rupees >= 0)`
5. `payments` — Payment vouchers & UTR audit references
6. `cashbook` — Daily `AAVAK`/`JAVAK` cash & online entries
7. `backups` — PRO cloud backup snapshot metadata
8. `analytics_daily` — PRO daily KPI rollups
9. `user_notifications` — Cross-user phone-matched real-time alerts

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run frontend dev server (http://localhost:3000)
npm run dev

# Run Express backend server
npm run server

# Type-check & build production bundle
npm run lint
npm run build
```

---

## 📄 Academic Deliverables
- **Live Production App:** [https://ugharani.vercel.app](https://ugharani.vercel.app)
- **Project Report:** `Ugharani_MScIT_Project_Report_Final.docx` (M.Sc. I.T. — Shree Swami Vivekanand College, Surendranagar)
- **Presentation:** `Ugharani_MScIT_Presentation_Final.pptx` (20-Slide Emerald & Gold FinTech Deck)

## 📄 License
Apache License 2.0
