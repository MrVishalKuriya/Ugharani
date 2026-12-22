export type AppLanguage = 'gu' | 'hi' | 'en';

export type SubscriptionTier = 'STARTER' | 'PRO';

export interface UserAccount {
  id: string;
  email: string;
  phoneNumber?: string;
  displayName: string;
  photoUrl: string | null;
  authProvider: 'GOOGLE' | 'PHONE' | 'DEMO';
  businessName: string;
  gstin?: string;
  pan?: string;
  address?: string;
  city?: string;
  upiId: string;
  upiVpa?: string;
  isPro?: boolean;
  planTier?: SubscriptionTier;
  proCode?: string;
  proActivatedAt?: string;
  proExpiresAt?: string;
  billingCycle?: 'NONE' | 'MONTHLY' | 'YEARLY' | 'LIFETIME';
  storageQuotaMb?: number;
  brandLogoUrl?: string;
  brandPrimaryColor?: string;
  invoiceFooterNote?: string;
  invoicePrefix?: string;
}

export type PartyType = 'CUSTOMER' | 'SUPPLIER' | 'BOTH';

export interface CustomerEntity {
  id: string;
  userId: string;
  name: string;
  partyType?: PartyType;
  whatsappNumber: string;
  email?: string;
  gstin?: string;
  pan?: string;
  city?: string;
  address?: string;
  creditLimit?: number;
  paymentTermsDays?: number;
  nextReminderDate?: string;
  notes: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPercent: number; // 0, 5, 12, 18, 28
  amount: number;
}

export type InvoiceType = 'SALE' | 'PURCHASE';
export type InvoiceStatus = 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';

export interface InvoiceEntity {
  id: string;
  invoiceNumber: string;
  userId: string;
  partyId: string;
  partyName: string;
  partyPhone: string;
  partyGstin?: string;
  type: InvoiceType;
  invoiceDate: string;
  dueDate: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  status: InvoiceStatus;
  paymentRef?: string;
  notes?: string;
  createdAt: string;
}

export type DueStatus = 'pending' | 'overdue' | 'paid' | 'failed_retrying' | 'disputed';

export interface DueEntity {
  id: string;
  userId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  amountInRupees: number;
  transactionType: 'GIVE' | 'GET'; // GIVE = You gave (Customer owes you / લેવાના), GET = You took (You owe supplier / આપવાના)
  description: string;
  dueDate: string;
  status: DueStatus;
  transactionRef: string;
  invoiceId?: string;
  receiptImageUrl?: string;
  createdAt: string;
}

export type VoucherType = 'RECEIPT' | 'PAYMENT';
export type PaymentMethod = 'UPI' | 'CASH' | 'BANK_TRANSFER' | 'CHEQUE';
export type VerificationStatus = 'VERIFIED_RECEIVED' | 'CLAIMED_UNCONFIRMED' | 'FAILED_BOUNCED';

export interface PaymentRecordEntity {
  id: string;
  voucherNumber?: string;
  userId: string;
  dueId?: string;
  invoiceId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  amountRupees: number;
  type?: VoucherType;
  paymentMethod: PaymentMethod;
  verificationStatus: VerificationStatus;
  bankReferenceNumber: string; // 12-digit UTR or Cheque number
  date: string;
  notes: string;
  createdAt: string;
}

export interface ErpSummaryStats {
  totalReceivables: number;
  totalPayables: number;
  netCashFlow: number;
  overdueReceivables: number;
  overduePayables: number;
  totalSalesTurnover: number;
  totalPurchases: number;
  activeCustomersCount: number;
  activeSuppliersCount: number;
  unpaidInvoicesCount: number;
}

export interface UpiPaymentData {
  payeeVpa: string;
  payeeName: string;
  amount?: number;
  currency?: string;
  transactionNote?: string;
  transactionRef?: string;
  merchantCode?: string;
  sign?: string;
}

export enum QrSecurityStatus {
  VERIFIED_SAFE = 'VERIFIED_SAFE',
  VPA_MISMATCH_TAMPERED = 'VPA_MISMATCH_TAMPERED',
  MALFORMED_URI = 'MALFORMED_URI',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
}

export interface UpiValidationResult {
  isValid: boolean;
  securityStatus: QrSecurityStatus;
  errors: string[];
  warnings: string[];
  parsedData: UpiPaymentData | null;
  rawQrString: string;
}

export type CashbookEntryType = 'AAVAK' | 'JAVAK';
export type CashbookPaymentMode = 'CASH' | 'ONLINE';
export type CashbookCategory =
  | 'SALES'
  | 'COLLECTION'
  | 'PURCHASE'
  | 'SHOP_EXPENSE'
  | 'TRANSPORT'
  | 'SALARY'
  | 'RENT_BILL'
  | 'OTHER';

export interface CashbookEntry {
  id: string;
  userId: string;
  type: CashbookEntryType; // AAVAK = Cash In (આવક), JAVAK = Cash Out (જાવક)
  amount: number;
  paymentMode: CashbookPaymentMode;
  category: CashbookCategory;
  partyId?: string;
  partyName?: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  createdAt: string;
}

export interface StockItem {
  id: string;
  userId: string;
  name: string;
  unit: string; // pcs, kg, meter, box, packet, liter
  salePrice: number;
  purchasePrice: number;
  quantity: number;
  lowStockThreshold: number;
  sku?: string;
  updatedAt: string;
}

export type StaffAttendanceStatus = 'P' | 'A' | 'H'; // Present, Absent, Half-day

export interface StaffMember {
  id: string;
  userId: string;
  name: string;
  phone: string;
  role: string;
  monthlySalary: number;
  joinedDate: string;
  createdAt: string;
}

export interface StaffAttendanceRecord {
  id: string;
  userId: string;
  staffId: string;
  date: string; // YYYY-MM-DD
  status: StaffAttendanceStatus;
}

export interface StaffAdvanceRecord {
  id: string;
  userId: string;
  staffId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export type RecycleBinItem =
  | {
      id: string;
      userId: string;
      kind: 'customer';
      deletedAt: string;
      label: string;
      payload: CustomerEntity;
    }
  | {
      id: string;
      userId: string;
      kind: 'due';
      deletedAt: string;
      label: string;
      payload: DueEntity;
    };
