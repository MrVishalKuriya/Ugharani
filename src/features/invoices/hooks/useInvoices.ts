import { useState, useEffect, useCallback, useMemo } from 'react';
import { InvoiceEntity, InvoiceStatus } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';

export function useInvoices(userId: string) {
  const [invoices, setInvoices] = useState<InvoiceEntity[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SALE' | 'PURCHASE' | 'UNPAID' | 'OVERDUE' | 'PAID'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadInvoices = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    const data = db.getInvoices(userId);
    setInvoices(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const addInvoice = (invoice: Omit<InvoiceEntity, 'id' | 'createdAt'>): InvoiceEntity => {
    const today = new Date().toISOString().split('T')[0];
    const newInvoice: InvoiceEntity = {
      ...invoice,
      id: `inv_${Date.now()}`,
      createdAt: today,
    };
    db.saveInvoice(newInvoice);
    loadInvoices();
    return newInvoice;
  };

  const settleInvoice = (invoiceId: string, utrNumber: string, amount?: number) => {
    db.settleInvoice(invoiceId, utrNumber, amount);
    loadInvoices();
  };

  const deleteInvoice = (id: string) => {
    db.deleteInvoice(id);
    loadInvoices();
  };

  const updateInvoice = (updated: InvoiceEntity) => {
    db.saveInvoice(updated);
    loadInvoices();
  };

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      if (!inv) return false;
      const q = (searchQuery || '').toLowerCase().trim();
      const invoiceNumber = (inv.invoiceNumber || '').toLowerCase();
      const partyName = (inv.partyName || '').toLowerCase();
      const partyPhone = inv.partyPhone || '';
      const partyGstin = (inv.partyGstin || '').toLowerCase();

      const matchesSearch =
        !q ||
        invoiceNumber.includes(q) ||
        partyName.includes(q) ||
        partyPhone.includes(q) ||
        partyGstin.includes(q);

      if (!matchesSearch) return false;

      if (filter === 'SALE') return inv.type === 'SALE';
      if (filter === 'PURCHASE') return inv.type === 'PURCHASE';
      if (filter === 'UNPAID') return inv.status === 'UNPAID' || inv.status === 'PARTIAL';
      if (filter === 'OVERDUE') return inv.status === 'OVERDUE';
      if (filter === 'PAID') return inv.status === 'PAID';
      return true;
    });
  }, [invoices, filter, searchQuery]);

  // ERP Metrics
  const metrics = useMemo(() => {
    const salesInvoices = invoices.filter(i => i.type === 'SALE');
    const purchaseInvoices = invoices.filter(i => i.type === 'PURCHASE');

    const totalSales = salesInvoices.reduce((sum, i) => sum + i.totalAmount, 0);
    const totalPurchases = purchaseInvoices.reduce((sum, i) => sum + i.totalAmount, 0);

    const totalReceivables = salesInvoices.reduce((sum, i) => sum + i.balanceDue, 0);
    const totalPayables = purchaseInvoices.reduce((sum, i) => sum + i.balanceDue, 0);

    const overdueReceivables = salesInvoices
      .filter(i => i.status === 'OVERDUE')
      .reduce((sum, i) => sum + i.balanceDue, 0);

    const paidInvoicesCount = invoices.filter(i => i.status === 'PAID').length;
    const pendingInvoicesCount = invoices.filter(i => i.status === 'UNPAID' || i.status === 'PARTIAL').length;
    const overdueInvoicesCount = invoices.filter(i => i.status === 'OVERDUE').length;

    return {
      totalSales,
      totalPurchases,
      totalReceivables,
      totalPayables,
      overdueReceivables,
      paidInvoicesCount,
      pendingInvoicesCount,
      overdueInvoicesCount,
    };
  }, [invoices]);

  return {
    invoices: filteredInvoices,
    allInvoices: invoices,
    metrics,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    loading,
    addInvoice,
    updateInvoice,
    settleInvoice,
    deleteInvoice,
    refreshInvoices: loadInvoices,
  };
}
