import { PaymentRecordEntity, UpiPaymentData, UpiValidationResult } from '../../../shared/types';

export type PaymentTab = 'history' | 'utr_lookup' | 'failed_txns' | 'qr_lab';

export interface UtrLookupResult {
  found: boolean;
  payment?: PaymentRecordEntity;
  bankStatus?: 'SUCCESS_SETTLED' | 'PENDING_CLEARANCE' | 'NOT_FOUND_ON_NPCI';
  settlementAccount?: string;
}

export type { PaymentRecordEntity, UpiPaymentData, UpiValidationResult };
