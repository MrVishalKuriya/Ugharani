import { useState, useEffect, useCallback } from 'react';
import { DueEntity, DueFilter, DueFormData } from '../types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';

export function useDues(userId: string) {
  const [dues, setDues] = useState<DueEntity[]>([]);
  const [filter, setFilter] = useState<DueFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDues = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    const data = db.getDues(userId);
    setDues(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadDues();
    const unsub = db.subscribe(() => {
      loadDues();
    });
    return unsub;
  }, [loadDues]);

  const addDue = (formData: DueFormData): DueEntity => {
    const today = new Date().toISOString().split('T')[0];
    const isOverdue = formData.dueDate && formData.dueDate < today;
    
    const newDue: DueEntity = {
      id: generateUuid(),
      userId,
      customerId: formData.customerId,
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      amountInRupees: formData.amountInRupees,
      transactionType: formData.transactionType,
      description: formData.description,
      dueDate: formData.dueDate || today,
      status: isOverdue ? 'overdue' : 'pending',
      transactionRef: 'UGHR' + Date.now().toString().slice(-8),
      createdAt: today,
    };

    db.saveDue(newDue);
    loadDues();
    return newDue;
  };

  const markDueAsPaid = (dueId: string, utrNumber?: string) => {
    const target = dues.find(d => d.id === dueId);
    if (!target) return;

    const updated: DueEntity = {
      ...target,
      status: 'paid',
    };
    db.saveDue(updated);

    // Also auto-record a payment entry
    db.savePayment({
      id: 'pay_' + Date.now(),
      userId,
      dueId: target.id,
      customerId: target.customerId,
      customerName: target.customerName,
      customerPhone: target.customerPhone,
      amountRupees: target.amountInRupees,
      paymentMethod: 'UPI',
      verificationStatus: 'VERIFIED_RECEIVED',
      bankReferenceNumber: utrNumber || (Math.floor(100000000000 + Math.random() * 900000000000).toString()),
      date: new Date().toISOString().split('T')[0],
      notes: `Settled due: ${target.description || 'Ledger entry'}`,
      createdAt: new Date().toISOString().split('T')[0],
    });

    loadDues();
  };

  const deleteDue = (dueId: string) => {
    db.deleteDue(dueId);
    loadDues();
  };

  const updateDue = (updated: DueEntity) => {
    db.saveDue(updated);
    loadDues();
  };

  const filteredDues = dues.filter(due => {
    if (!due) return false;
    const q = (searchQuery || '').toLowerCase().trim();
    if (q) {
      const customerName = (due.customerName || '').toLowerCase();
      const customerPhone = (due.customerPhone || '');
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

  const totals = {
    youWillGet: dues
      .filter(d => d.transactionType === 'GIVE' && d.status !== 'paid')
      .reduce((sum, d) => sum + d.amountInRupees, 0),
    youWillGive: dues
      .filter(d => d.transactionType === 'GET' && d.status !== 'paid')
      .reduce((sum, d) => sum + d.amountInRupees, 0),
    overdueCount: dues.filter(d => d.status === 'overdue').length,
    pendingCount: dues.filter(d => d.status === 'pending').length,
    paidCount: dues.filter(d => d.status === 'paid').length,
  };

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
    deleteDue,
    refreshDues: loadDues,
  };
}
