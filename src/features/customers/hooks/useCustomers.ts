import { useState, useMemo, useEffect } from 'react';
import { CustomerEntity, DueEntity } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { generateUuid } from '../../../shared/lib/syncService';

export function useCustomers(userId: string, dues: DueEntity[]) {
  const [customers, setCustomers] = useState<CustomerEntity[]>(() => db.getCustomers(userId));

  // Compute balance for each customer (GIVE - GET)
  const customerBalances = useMemo(() => {
    const map = new Map<string, number>();
    customers.forEach(cust => {
      const custDues = dues.filter(d => d.customerId === cust.id);
      const giveSum = custDues
        .filter(d => d.transactionType === 'GIVE' && d.status !== 'paid')
        .reduce((sum, d) => sum + d.amountInRupees, 0);
      const getSum = custDues
        .filter(d => d.transactionType === 'GET')
        .reduce((sum, d) => sum + d.amountInRupees, 0);
      map.set(cust.id, giveSum - getSum);
    });
    return map;
  }, [customers, dues]);

  // Overall Khatabook summary
  const summary = useMemo(() => {
    let totalGet = 0;
    let totalGive = 0;
    let getCount = 0;
    let giveCount = 0;
    let settledCount = 0;

    customers.forEach(cust => {
      const bal = customerBalances.get(cust.id) || 0;
      if (bal > 0) {
        totalGet += bal;
        getCount++;
      } else if (bal < 0) {
        totalGive += Math.abs(bal);
        giveCount++;
      } else {
        settledCount++;
      }
    });

    return {
      totalYouWillGet: totalGet,
      totalYouWillGive: totalGive,
      netBalance: totalGet - totalGive,
      getCustomersCount: getCount,
      giveCustomersCount: giveCount,
      settledCustomersCount: settledCount,
    };
  }, [customers, customerBalances]);

  const addCustomer = (name: string, phone: string, notes: string = '') => {
    const newCust: CustomerEntity = {
      id: generateUuid(),
      userId,
      name: name.trim(),
      whatsappNumber: phone.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    db.saveCustomer(newCust);
    setCustomers(prev => [...prev, newCust]);
    return newCust;
  };

  const deleteCustomer = (id: string) => {
    db.deleteCustomer(id);
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  const updateCustomer = (updated: CustomerEntity) => {
    db.saveCustomer(updated);
    setCustomers(prev => prev.map(c => (c.id === updated.id ? updated : c)));
  };

  const refreshCustomers = () => {
    setCustomers(db.getCustomers(userId));
  };

  // Reload customers whenever userId changes or when database updates from cloud
  useEffect(() => {
    refreshCustomers();
    const unsub = db.subscribe(() => {
      refreshCustomers();
    });
    return unsub;
  }, [userId]);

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
