import { CustomerEntity, DueEntity } from '../../../shared/types';

export type DueFilter = 'all' | 'give' | 'get' | 'pending' | 'overdue' | 'paid';

export interface DueFormData {
  customerId: string;
  customerName: string;
  customerPhone: string;
  amountInRupees: number;
  transactionType: 'GIVE' | 'GET';
  description: string;
  dueDate: string;
  receiptImageUrl?: string;
}

export type { CustomerEntity, DueEntity };
