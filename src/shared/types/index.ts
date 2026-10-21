export interface UserAccount {
  id: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  authProvider: 'GOOGLE' | 'DEMO';
  businessName: string;
  upiId: string;
  upiVpa?: string;
}

export interface ProfileEntity {
  id: string;
  businessName: string;
  ownerName: string;
  upiId: string;
  phone: string;
  language: 'gu' | 'hi' | 'en';
}

export interface CustomerEntity {
  id: string;
  userId: string;
  name: string;
  whatsappNumber: string;
  notes: string;
  createdAt: string;
}

export interface DueEntity {
  id: string;
  userId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  amountInRupees: number;
  transactionType: 'GIVE' | 'GET'; // GIVE = You gave (Customer owes you / લેવાના), GET = You took (You owe customer / આપવાના)
  description: string;
  dueDate: string;
  status: 'pending' | 'overdue' | 'paid' | 'failed_retrying' | 'disputed';
  transactionRef: string;
  createdAt: string;
}

export interface PaymentRecordEntity {
  id: string;
  userId: string;
  dueId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  amountRupees: number;
  paymentMethod: 'UPI' | 'CASH' | 'BANK_TRANSFER';
  verificationStatus: 'VERIFIED_RECEIVED' | 'CLAIMED_UNCONFIRMED' | 'FAILED_BOUNCED';
  bankReferenceNumber: string; // 12-digit UTR
  date: string;
  notes: string;
  createdAt: string;
}

export interface KhatabookSummary {
  totalYouWillGet: number;
  totalYouWillGive: number;
  netBalance: number;
  getCustomersCount: number;
  giveCustomersCount: number;
  settledCustomersCount: number;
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
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS'
}

export interface UpiValidationResult {
  isValid: boolean;
  securityStatus: QrSecurityStatus;
  errors: string[];
  warnings: string[];
  parsedData: UpiPaymentData | null;
  rawQrString: string;
}
