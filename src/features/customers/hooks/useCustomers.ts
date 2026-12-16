import { useState, useMemo, useEffect, useCallback } from 'react';
import { CustomerEntity, DueEntity, PartyType } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';
import { computePortfolioLedger } from '../../../shared/utils/ledgerCalculations';

export function useCustomers(userId: string, dues: DueEntity[]) {
  const [customers, setCustomers] = useState<CustomerEntity[]>(() =>
    userId ? db.getCustomers(userId) : []
  );

  // Unified double-entry portfolio ledger calculation
  const portfolio = useMemo(
    () => computePortfolioLedger(customers, dues),
    [customers, dues]
  );

  const customerBalances = portfolio.customerBalances;

  const summary = useMemo(
    () => ({
      totalYouWillGet: portfolio.totalYouWillGet,
      totalYouWillGive: portfolio.totalYouWillGive,
      netBalance: portfolio.netBalance,
      getCustomersCount: portfolio.getCustomersCount,
      giveCustomersCount: portfolio.giveCustomersCount,
      settledCustomersCount: portfolio.settledCustomersCount,
    }),
    [portfolio]
  );

  const addCustomer = useCallback(
    (name: string, phone: string, notes: string = '', partyType: PartyType = 'CUSTOMER') => {
      const newCust: CustomerEntity = {
        id: generateUuid(),
        userId,
        name: name.trim(),
        partyType,
        whatsappNumber: phone.trim(),
        notes: notes.trim(),
        createdAt: new Date().toISOString().split('T')[0],
      };
      db.saveCustomer(newCust);
      return newCust;
    },
    [userId]
  );

  const deleteCustomer = useCallback((id: string) => {
    db.deleteCustomer(id);
  }, []);

  const updateCustomer = useCallback((updated: CustomerEntity) => {
    db.saveCustomer(updated);
  }, []);

  const refreshCustomers = useCallback(() => {
    if (!userId) {
      setCustomers([]);
      return;
    }
    setCustomers(db.getCustomers(userId));
  }, [userId]);

  useEffect(() => {
    refreshCustomers();
    const unsub = db.subscribe('customers', () => {
      refreshCustomers();
    });
    return unsub;
  }, [refreshCustomers]);

  return {
    customers,
    customerBalances,
    summary,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    refreshCustomers,
  };
}
