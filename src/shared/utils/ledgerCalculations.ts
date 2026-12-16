import { CustomerEntity, DueEntity } from '../types';

export interface DueWithRunningBalance extends DueEntity {
  runningBalance: number;
}

export interface PartyLedgerSummary {
  totalGave: number;
  totalGot: number;
  openGive: number;
  openGet: number;
  netBalance: number; // > 0 => You'll get (લેવાના), < 0 => You'll give (આપવાના), 0 => Settled
  rowsWithRunningBalance: DueWithRunningBalance[];
}

export interface PortfolioLedgerSummary {
  customerBalances: Map<string, number>;
  partyLedgers: Map<string, PartyLedgerSummary>;
  totalYouWillGet: number;
  totalYouWillGive: number;
  netBalance: number;
  getCustomersCount: number;
  giveCustomersCount: number;
  settledCustomersCount: number;
}

/**
 * Deterministic chronological ordering for double-entry ledger rows.
 * Older entries come first; newer entries come later so runningBalance flows accurately.
 */
export function sortDuesChronologically(dues: DueEntity[]): DueEntity[] {
  return [...dues].sort((a, b) => {
    const dateA = a.dueDate || '';
    const dateB = b.dueDate || '';
    if (dateA !== dateB) return dateA.localeCompare(dateB);

    const createdA = a.createdAt || '';
    const createdB = b.createdAt || '';
    if (createdA !== createdB) return createdA.localeCompare(createdB);

    const refA = a.transactionRef || '';
    const refB = b.transactionRef || '';
    if (refA !== refB) return refA.localeCompare(refB);

    return (a.id || '').localeCompare(b.id || '');
  });
}

/**
 * Single Source of Truth for an individual party's Khatabook ledger calculation.
 *
 * Double-entry invariant:
 * - Unpaid GIVE: adds +amount to runningBalance, contributes to totalGave & openGive.
 * - Unpaid GET:  adds -amount to runningBalance, contributes to totalGot & openGet.
 * - Paid GIVE:   settled in full, so adds 0 to runningBalance; contributes to BOTH totalGave & totalGot.
 * - Paid GET:    settled in full, so adds 0 to runningBalance; contributes to BOTH totalGot & totalGave.
 *
 * Result: totalGave - totalGot === openGive - openGet === final runningBalance === netBalance (100% consistent).
 */
export function computePartyLedger(dues: DueEntity[]): PartyLedgerSummary {
  const sorted = sortDuesChronologically(dues);
  let totalGave = 0;
  let totalGot = 0;
  let openGive = 0;
  let openGet = 0;
  let running = 0;

  const rowsWithRunningBalance: DueWithRunningBalance[] = sorted.map(d => {
    const amt = Math.max(0, Number(d.amountInRupees) || 0);
    const isPaid = d.status === 'paid';
    const isGive = d.transactionType === 'GIVE';

    if (isGive) {
      totalGave += amt;
      if (isPaid) {
        totalGot += amt;
      } else {
        openGive += amt;
        running += amt;
      }
    } else {
      totalGot += amt;
      if (isPaid) {
        totalGave += amt;
      } else {
        openGet += amt;
        running -= amt;
      }
    }

    return {
      ...d,
      runningBalance: running,
    };
  });

  return {
    totalGave,
    totalGot,
    openGive,
    openGet,
    netBalance: running,
    rowsWithRunningBalance,
  };
}

/**
 * Computes party-netted Khatabook portfolio totals so summary cards ("You will get" / "You will give")
 * match the sum of individual party balances cleanly and never double-count offset entries for the same party.
 */
export function computePortfolioLedger(
  customers: CustomerEntity[],
  dues: DueEntity[]
): PortfolioLedgerSummary {
  const duesByCustomer = new Map<string, DueEntity[]>();
  dues.forEach(d => {
    const key = d.customerId || 'unassigned';
    const arr = duesByCustomer.get(key) || [];
    arr.push(d);
    duesByCustomer.set(key, arr);
  });

  const customerBalances = new Map<string, number>();
  const partyLedgers = new Map<string, PartyLedgerSummary>();
  const processedIds = new Set<string>();

  let totalYouWillGet = 0;
  let totalYouWillGive = 0;
  let getCustomersCount = 0;
  let giveCustomersCount = 0;
  let settledCustomersCount = 0;

  customers.forEach(cust => {
    processedIds.add(cust.id);
    const ledger = computePartyLedger(duesByCustomer.get(cust.id) || []);
    partyLedgers.set(cust.id, ledger);
    customerBalances.set(cust.id, ledger.netBalance);

    if (ledger.netBalance > 0) {
      totalYouWillGet += ledger.netBalance;
      getCustomersCount++;
    } else if (ledger.netBalance < 0) {
      totalYouWillGive += Math.abs(ledger.netBalance);
      giveCustomersCount++;
    } else {
      settledCustomersCount++;
    }
  });

  // Also include any dues whose customerId is not yet in customers[] so totals stay accurate
  duesByCustomer.forEach((orphanDues, custId) => {
    if (processedIds.has(custId)) return;
    const ledger = computePartyLedger(orphanDues);
    partyLedgers.set(custId, ledger);
    customerBalances.set(custId, ledger.netBalance);

    if (ledger.netBalance > 0) {
      totalYouWillGet += ledger.netBalance;
    } else if (ledger.netBalance < 0) {
      totalYouWillGive += Math.abs(ledger.netBalance);
    }
  });

  return {
    customerBalances,
    partyLedgers,
    totalYouWillGet,
    totalYouWillGive,
    netBalance: totalYouWillGet - totalYouWillGive,
    getCustomersCount,
    giveCustomersCount,
    settledCustomersCount,
  };
}
