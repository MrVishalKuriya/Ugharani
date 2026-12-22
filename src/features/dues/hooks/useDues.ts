import { useState, useEffect, useCallback, useMemo } from 'react';
import { DueEntity, DueFilter, DueFormData } from '../types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';
import { computePortfolioLedger } from '../../../shared/utils/ledgerCalculations';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';

export function useDues(userId: string) {
  const [dues, setDues] = useState<DueEntity[]>(() => (userId ? db.getDues(userId) : []));
  const [filter, setFilter] = useState<DueFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDues = useCallback(() => {
    if (!userId) {
      setDues([]);
      return;
    }
    setDues(db.getDues(userId));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadDues();
    const unsub = db.subscribe('dues', () => {
      loadDues();
    });
    return unsub;
  }, [loadDues]);

  const addDue = useCallback(
    (formData: DueFormData): DueEntity => {
      const today = getLocalTodayDateStr();
      const isOverdue = formData.dueDate && formData.dueDate < today;

      let resolvedCustomerId = formData.customerId;
      let resolvedName = (formData.customerName || '').trim() || 'Customer';
      let resolvedPhone = (formData.customerPhone || '').trim() || '-';

      if (userId) {
        const existingCustomers = db.getCustomers(userId);
        const foundCustomer = existingCustomers.find(c => c.id === resolvedCustomerId);
        if (!foundCustomer) {
          const cleanDigits = resolvedPhone.replace(/\D/g, '').slice(-10);
          const phoneMatch = cleanDigits.length === 10
            ? existingCustomers.find(c => (c.whatsappNumber || '').replace(/\D/g, '').slice(-10) === cleanDigits)
            : undefined;
          if (phoneMatch) {
            resolvedCustomerId = phoneMatch.id;
            resolvedName = phoneMatch.name;
            resolvedPhone = phoneMatch.whatsappNumber;
          } else {
            const newCustId = resolvedCustomerId && !resolvedCustomerId.startsWith('cust_')
              ? resolvedCustomerId
              : generateUuid();
            resolvedCustomerId = newCustId;
            db.saveCustomer({
              id: newCustId,
              userId,
              name: resolvedName,
              partyType: formData.transactionType === 'GET' ? 'SUPPLIER' : 'CUSTOMER',
              whatsappNumber: resolvedPhone,
              notes: '',
              createdAt: today,
            });
          }
        }
      }

      const newDue: DueEntity = {
        id: generateUuid(),
        userId,
        customerId: resolvedCustomerId,
        customerName: resolvedName,
        customerPhone: resolvedPhone,
        amountInRupees: Math.max(0, Number(formData.amountInRupees) || 0),
        transactionType: formData.transactionType,
        description: formData.description,
        dueDate: formData.dueDate || today,
        status: isOverdue ? 'overdue' : 'pending',
        transactionRef: 'UGHR' + Date.now().toString().slice(-8),
        receiptImageUrl: formData.receiptImageUrl,
        createdAt: today,
      };

      db.saveDue(newDue);
      return newDue;
    },
    [userId]
  );

  const markDueAsPaid = useCallback(
    (dueId: string, utrNumber?: string) => {
      const latestDues = db.getDues(userId);
      const target = latestDues.find(d => d.id === dueId);
      if (!target) return;

      const updated: DueEntity = {
        ...target,
        status: 'paid',
      };
      db.saveDue(updated);

      db.savePayment({
        id: generateUuid(),
        userId,
        dueId: target.id,
        customerId: target.customerId,
        customerName: target.customerName,
        customerPhone: target.customerPhone,
        amountRupees: target.amountInRupees,
        type: target.transactionType === 'GIVE' ? 'RECEIPT' : 'PAYMENT',
        paymentMethod: 'UPI',
        verificationStatus: 'VERIFIED_RECEIVED',
        bankReferenceNumber:
          utrNumber || Math.floor(100000000000 + Math.random() * 900000000000).toString(),
        date: getLocalTodayDateStr(),
        notes: `Settled due: ${target.description || 'Ledger entry'}`,
        createdAt: getLocalTodayDateStr(),
      });
    },
    [userId]
  );

  const settleCustomerBalance = useCallback(
    (
      customerId: string,
      customerName: string,
      customerPhone: string,
      netBalanceToSettle: number
    ): number => {
      return db.settleCustomerBalance(
        userId,
        customerId,
        customerName,
        customerPhone,
        netBalanceToSettle
      );
    },
    [userId]
  );

  const deleteDue = useCallback((dueId: string) => {
    db.deleteDue(dueId);
  }, []);

  const updateDue = useCallback((updated: DueEntity) => {
    db.saveDue(updated);
  }, []);

  const filteredDues = useMemo(() => {
    const q = (searchQuery || '').toLowerCase().trim();
    return dues.filter(due => {
      if (!due) return false;
      if (q) {
        const customerName = (due.customerName || '').toLowerCase();
        const customerPhone = due.customerPhone || '';
        const description = (due.description || '').toLowerCase();
        const transactionRef = (due.transactionRef || '').toLowerCase();

        const matchesSearch =
          customerName.includes(q) ||
          customerPhone.includes(q) ||
          description.includes(q) ||
          transactionRef.includes(q);

        if (!matchesSearch) return false;
      }

      if (filter === 'give') return due.transactionType === 'GIVE';
      if (filter === 'get') return due.transactionType === 'GET';
      if (filter === 'pending') return due.status === 'pending';
      if (filter === 'overdue') return due.status === 'overdue';
      if (filter === 'paid') return due.status === 'paid';
      return true;
    });
  }, [dues, searchQuery, filter]);

  const totals = useMemo(() => {
    const portfolio = computePortfolioLedger([], dues);
    return {
      youWillGet: portfolio.totalYouWillGet,
      youWillGive: portfolio.totalYouWillGive,
      overdueCount: dues.filter(d => d.status === 'overdue').length,
      pendingCount: dues.filter(d => d.status === 'pending').length,
      paidCount: dues.filter(d => d.status === 'paid').length,
    };
  }, [dues]);

  return {
    dues: filteredDues,
    allDues: dues,
    totals,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    loading,
    addDue,
    updateDue,
    markDueAsPaid,
    settleCustomerBalance,
    deleteDue,
    refreshDues: loadDues,
  };
}
