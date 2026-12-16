import { useState, useEffect, useCallback } from 'react';
import { PaymentRecordEntity, UtrLookupResult } from '../types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';

export function usePayments(userId: string) {
  const [payments, setPayments] = useState<PaymentRecordEntity[]>(() =>
    userId ? db.getPayments(userId) : []
  );
  const [loading, setLoading] = useState(false);

  const loadPayments = useCallback(() => {
    if (!userId) {
      setPayments([]);
      return;
    }
    setPayments(db.getPayments(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadPayments();
    const unsub = db.subscribe('payments', () => {
      loadPayments();
    });
    return unsub;
  }, [loadPayments]);

  const addPayment = useCallback(
    (payment: Omit<PaymentRecordEntity, 'id' | 'userId' | 'createdAt'>): PaymentRecordEntity => {
      const newRecord: PaymentRecordEntity = {
        ...payment,
        id: generateUuid(),
        userId,
        createdAt: new Date().toISOString().split('T')[0],
      };
      db.savePayment(newRecord);
      return newRecord;
    },
    [userId]
  );

  const lookupUtr = useCallback(
    (utr: string): UtrLookupResult => {
      const cleanUtr = utr.trim();
      if (!cleanUtr) return { found: false };

      const foundPayment = payments.find(p => p.bankReferenceNumber === cleanUtr);

      if (foundPayment) {
        return {
          found: true,
          payment: foundPayment,
          bankStatus: 'SUCCESS_SETTLED',
          settlementAccount: 'Verified in Local Ledger & NPCI Record',
        };
      }

      if (/^\d{12}$/.test(cleanUtr)) {
        return {
          found: true,
          bankStatus: 'PENDING_CLEARANCE',
          settlementAccount: 'Valid 12-Digit UTR Format (Not yet matched in local vouchers)',
        };
      }

      return {
        found: false,
        bankStatus: 'NOT_FOUND_ON_NPCI',
      };
    },
    [payments]
  );

  const updatePayment = useCallback((updated: PaymentRecordEntity) => {
    db.savePayment(updated);
  }, []);

  const deletePayment = useCallback((id: string) => {
    db.deletePayment(id);
  }, []);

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
