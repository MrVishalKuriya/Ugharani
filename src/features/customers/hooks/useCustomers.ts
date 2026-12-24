import { useState, useMemo, useEffect, useCallback } from 'react';
import { CustomerEntity, DueEntity, PartyType } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';
import { computePortfolioLedger } from '../../../shared/utils/ledgerCalculations';

function normalizePhoneKey(phone?: string | null): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 10) return '';
  return digits.slice(-10);
}

export function useCustomers(userId: string, dues: DueEntity[]) {
  const [rawCustomers, setRawCustomers] = useState<CustomerEntity[]>(() =>
    userId ? db.getCustomers(userId) : []
  );

  // Deduplicate parties by normalized last-10-digit mobile number so the same
  // party never appears twice on screen (e.g. local +91 9825882183 vs synced +91 98258 82183).
  const { customers, canonicalDues } = useMemo(() => {
    const rawBalById = computePortfolioLedger(rawCustomers, dues).customerBalances;
    const byPhone = new Map<string, CustomerEntity>();
    const idRedirect = new Map<string, string>();
    const deduped: CustomerEntity[] = [];

    for (const c of rawCustomers) {
      const phoneKey = normalizePhoneKey(c.whatsappNumber);
      if (!phoneKey) {
        deduped.push(c);
        continue;
      }
      const existing = byPhone.get(phoneKey);
      if (!existing) {
        byPhone.set(phoneKey, c);
        deduped.push(c);
      } else {
        const existingHasBalance = Math.abs(rawBalById.get(existing.id) || 0) > 0;
        const candidateHasBalance = Math.abs(rawBalById.get(c.id) || 0) > 0;
        const candidateIsShared = c.id.startsWith('shared_cust_');
        const existingIsShared = existing.id.startsWith('shared_cust_');

        // Prefer keeping the party with active balance, or the local (non-shared_cust_) entry
        const preferCandidate =
          (!existingHasBalance && candidateHasBalance) ||
          (existingHasBalance === candidateHasBalance && existingIsShared && !candidateIsShared);

        if (preferCandidate) {
          idRedirect.set(existing.id, c.id);
          const idx = deduped.findIndex(item => item.id === existing.id);
          if (idx !== -1) deduped[idx] = c;
          byPhone.set(phoneKey, c);
        } else {
          idRedirect.set(c.id, existing.id);
        }
      }
    }

    const mappedDues =
      idRedirect.size === 0
        ? dues
        : dues.map(d => {
            const targetId = idRedirect.get(d.customerId);
            return targetId ? { ...d, customerId: targetId } : d;
          });

    return { customers: deduped, canonicalDues: mappedDues };
  }, [rawCustomers, dues]);

  // Unified double-entry portfolio ledger calculation
  const portfolio = useMemo(
    () => computePortfolioLedger(customers, canonicalDues),
    [customers, canonicalDues]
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
      const phoneKey = normalizePhoneKey(phone);
      if (phoneKey) {
        const existing = rawCustomers.find(c => normalizePhoneKey(c.whatsappNumber) === phoneKey);
        if (existing) {
          return existing;
        }
      }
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
    [userId, rawCustomers]
  );

  const deleteCustomer = useCallback((id: string) => {
    db.deleteCustomer(id);
  }, []);

  const updateCustomer = useCallback((updated: CustomerEntity) => {
    db.saveCustomer(updated);
  }, []);

  const refreshCustomers = useCallback(() => {
    if (!userId) {
      setRawCustomers([]);
      return;
    }
    setRawCustomers(db.getCustomers(userId));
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
