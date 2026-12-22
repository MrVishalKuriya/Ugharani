import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CashbookEntry,
  CashbookEntryType,
  CashbookPaymentMode,
  CashbookCategory,
} from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';

export type CashbookDateRange = 'today' | 'yesterday' | 'month' | 'all' | 'custom';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export interface NewCashbookEntryInput {
  type: CashbookEntryType;
  amount: number;
  paymentMode: CashbookPaymentMode;
  category: CashbookCategory;
  partyId?: string;
  partyName?: string;
  description: string;
  date?: string;
  time?: string;
}

export function useCashbook(userId: string) {
  const [entries, setEntries] = useState<CashbookEntry[]>(() =>
    userId ? db.getCashbookEntries(userId) : []
  );
  const [dateRange, setDateRange] = useState<CashbookDateRange>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIso());
  const [typeFilter, setTypeFilter] = useState<'ALL' | CashbookEntryType>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | CashbookPaymentMode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadEntries = useCallback(() => {
    if (!userId) {
      setEntries([]);
      return;
    }
    setEntries(db.getCashbookEntries(userId));
  }, [userId]);

  useEffect(() => {
    loadEntries();
    const unsub = db.subscribe('cashbook', () => {
      loadEntries();
    });
    return unsub;
  }, [loadEntries]);

  const addEntry = useCallback(
    (input: NewCashbookEntryInput) => {
      const entry: CashbookEntry = {
        id: `cb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        type: input.type,
        amount: Math.abs(Number(input.amount) || 0),
        paymentMode: input.paymentMode,
        category: input.category,
        partyId: input.partyId || undefined,
        partyName: input.partyName?.trim() || undefined,
        description: input.description.trim(),
        date: input.date || selectedDate || getTodayIso(),
        time: input.time || getCurrentTimeHHMM(),
        createdAt: new Date().toISOString(),
      };
      db.saveCashbookEntry(entry);
      return entry;
    },
    [selectedDate, userId]
  );

  const updateEntry = useCallback((updatedEntry: CashbookEntry) => {
    db.saveCashbookEntry(updatedEntry);
  }, []);

  const deleteEntry = useCallback((id: string) => {
    db.deleteCashbookEntry(id);
  }, []);

  const stepDate = useCallback(
    (deltaDays: number) => {
      const safeDate = selectedDate || getTodayIso();
      const base = new Date(`${safeDate}T00:00:00`);
      if (isNaN(base.getTime())) {
        setSelectedDate(getTodayIso());
        setDateRange('today');
        return;
      }
      base.setDate(base.getDate() + deltaDays);
      const y = base.getFullYear();
      const m = String(base.getMonth() + 1).padStart(2, '0');
      const d = String(base.getDate()).padStart(2, '0');
      const nextIso = `${y}-${m}-${d}`;
      setSelectedDate(nextIso);
      if (nextIso === getTodayIso()) setDateRange('today');
      else if (nextIso === getYesterdayIso()) setDateRange('yesterday');
      else setDateRange('custom');
    },
    [selectedDate]
  );

  const selectDateRange = useCallback((range: CashbookDateRange) => {
    setDateRange(range);
    if (range === 'today') setSelectedDate(getTodayIso());
    else if (range === 'yesterday') setSelectedDate(getYesterdayIso());
  }, []);

  const setCustomDate = useCallback((isoDate: string) => {
    if (!isoDate) return;
    setSelectedDate(isoDate);
    if (isoDate === getTodayIso()) setDateRange('today');
    else if (isoDate === getYesterdayIso()) setDateRange('yesterday');
    else setDateRange('custom');
  }, []);

  const dateScopedEntries = useMemo(() => {
    const todayIso = getTodayIso();
    const yesterdayIso = getYesterdayIso();
    const currentMonthPrefix = todayIso.slice(0, 7);

    return entries
      .filter(entry => {
        if (dateRange === 'today') return entry.date === todayIso;
        if (dateRange === 'yesterday') return entry.date === yesterdayIso;
        if (dateRange === 'month') return entry.date.startsWith(currentMonthPrefix);
        if (dateRange === 'custom') return entry.date === selectedDate;
        return true;
      })
      .sort((a, b) => {
        const keyA = `${a.date}T${a.time || '00:00'}`;
        const keyB = `${b.date}T${b.time || '00:00'}`;
        return keyB.localeCompare(keyA);
      });
  }, [entries, dateRange, selectedDate]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateScopedEntries.filter(entry => {
      if (typeFilter !== 'ALL' && entry.type !== typeFilter) return false;
      if (modeFilter !== 'ALL' && entry.paymentMode !== modeFilter) return false;
      if (!q) return true;
      return (
        entry.description.toLowerCase().includes(q) ||
        (entry.partyName || '').toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        String(entry.amount).includes(q)
      );
    });
  }, [dateScopedEntries, typeFilter, modeFilter, searchQuery]);

  const summary = useMemo(() => {
    let periodAavak = 0;
    let periodJavak = 0;
    let periodCashIn = 0;
    let periodCashOut = 0;
    let periodOnlineIn = 0;
    let periodOnlineOut = 0;

    for (const e of dateScopedEntries) {
      if (e.type === 'AAVAK') {
        periodAavak += e.amount;
        if (e.paymentMode === 'CASH') periodCashIn += e.amount;
        else periodOnlineIn += e.amount;
      } else {
        periodJavak += e.amount;
        if (e.paymentMode === 'CASH') periodCashOut += e.amount;
        else periodOnlineOut += e.amount;
      }
    }

    let overallAavak = 0;
    let overallJavak = 0;
    let overallCashBalance = 0;
    let overallOnlineBalance = 0;

    for (const e of entries) {
      if (e.type === 'AAVAK') {
        overallAavak += e.amount;
        if (e.paymentMode === 'CASH') overallCashBalance += e.amount;
        else overallOnlineBalance += e.amount;
      } else {
        overallJavak += e.amount;
        if (e.paymentMode === 'CASH') overallCashBalance -= e.amount;
        else overallOnlineBalance -= e.amount;
      }
    }

    return {
      periodAavak,
      periodJavak,
      periodNet: periodAavak - periodJavak,
      periodCashNet: periodCashIn - periodCashOut,
      periodOnlineNet: periodOnlineIn - periodOnlineOut,
      overallBalance: overallAavak - overallJavak,
      overallCashBalance,
      overallOnlineBalance,
      entryCount: dateScopedEntries.length,
    };
  }, [dateScopedEntries, entries]);

  return {
    entries: filteredEntries,
    allEntries: entries,
    summary,
    dateRange,
    selectedDate,
    typeFilter,
    modeFilter,
    searchQuery,
    setTypeFilter,
    setModeFilter,
    setSearchQuery,
    selectDateRange,
    setCustomDate,
    stepDate,
    addEntry,
    updateEntry,
    deleteEntry,
    refreshCashbook: loadEntries,
  };
}
