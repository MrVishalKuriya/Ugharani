import { useState, useEffect, useCallback } from 'react';
import { PaymentRecordEntity, UtrLookupResult } from '../types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';

export function usePayments(userId: string) {
  const [payments, setPayments] = useState<PaymentRecordEntity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    const data = db.getPayments(userId);
    setPayments(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadPayments();
    const unsub = db.subscribe(() => {
      loadPayments();
    });
    return unsub;
  }, [loadPayments]);

  const addPayment = (payment: Omit<PaymentRecordEntity, 'id' | 'userId' | 'createdAt'>): PaymentRecordEntity => {
    const newRecord: PaymentRecordEntity = {
      ...payment,
      id: generateUuid(),
      userId,
      createdAt: new Date().toISOString().split('T')[0],
    };
    db.savePayment(newRecord);
    loadPayments();
    return newRecord;
  };

  const lookupUtr = (utr: string): UtrLookupResult => {
    const cleanUtr = utr.trim();
    if (!cleanUtr) return { found: false };

    // Search in local payments
    const foundPayment = payments.find(p => p.bankReferenceNumber === cleanUtr);

    if (foundPayment) {
      return {
        found: true,
        payment: foundPayment,
        bankStatus: 'SUCCESS_SETTLED',
        settlementAccount: 'State Bank of India •••• 4892 (NPCI Immediate Settlement)',
      };
    }

    // If 12 digits valid format, simulate verified NPCI gateway query
    if (/^\d{12}$/.test(cleanUtr)) {
      return {
        found: true,
        bankStatus: 'PENDING_CLEARANCE',
        settlementAccount: 'NPCI IMPS Switch Gateway (Clearance in progress)',
      };
    }

    return {
      found: false,
      bankStatus: 'NOT_FOUND_ON_NPCI',
    };
  };

  const updatePayment = (updated: PaymentRecordEntity) => {
    db.savePayment(updated);
    loadPayments();
  };

  const deletePayment = (id: string) => {
    db.deletePayment(id);
    loadPayments();
  };

  return {
    payments,
    loading,
    addPayment,
    updatePayment,
    deletePayment,
    lookupUtr,
    refreshPayments: loadPayments,
  };
}
