import React from 'react';
import { UserPlus, Plus, Receipt, ShieldCheck } from 'lucide-react';
import { MainTabType } from './BottomTabBar';
import { loc } from '../utils/localeStrings';

interface ContextualActionFabProps {
  activeTab: MainTabType;
  language: 'gu' | 'hi' | 'en';
  onAddCustomer: () => void;
  onAddDue: () => void;
  onAddInvoice: () => void;
  onVerifyPayment: () => void;
}

/**
 * ContextualActionFab
 * Adaptive floating action button floating above MobileDock on mobile/Android.
 * Automatically adapts icon and label according to active section:
 * - Parties: "+ Add Customer"
 * - Dues & Ledger: "+ Add Due"
 * - Invoices: "+ New Invoice"
 * - Verify: "+ Verify Payment"
 * - Reports: "+ Add Entry"
 */
export const ContextualActionFab: React.FC<ContextualActionFabProps> = ({
  activeTab,
  language,
  onAddCustomer,
  onAddDue,
  onAddInvoice,
  onVerifyPayment,
}) => {
  if (activeTab === 'settings') return null;

  let label = '';
  let Icon = Plus;
  let onClick = onAddDue;

  switch (activeTab) {
    case 'customers':
      label = loc(language, 'ગ્રાહક ઉમેરો', 'ग्राहक जोड़ें', 'Add Customer');
      Icon = UserPlus;
      onClick = onAddCustomer;
      break;
    case 'invoices':
      label = loc(language, 'નવું બિલ', 'नया इनवॉइस', 'New Invoice');
      Icon = Receipt;
      onClick = onAddInvoice;
      break;
    case 'check_payment':
      label = loc(language, 'ચકાસણી કરો', 'सत्यापित करें', 'Verify Payment');
      Icon = ShieldCheck;
      onClick = onVerifyPayment;
      break;
    case 'billing':
      label = loc(language, 'હિસાબ ઉમેરો', 'नया हिसाब', 'Add Due Entry');
      Icon = Plus;
      onClick = onAddDue;
      break;
    case 'dues':
    default:
      label = loc(language, 'હિસાબ ઉમેરો', 'नया हिसाब', 'Add Due Entry');
      Icon = Plus;
      onClick = onAddDue;
      break;
  }

  return (
    <div id="tour-contextual-fab" className="fixed bottom-20 right-3.5 sm:right-6 z-40">
      <button
        onClick={onClick}
        aria-label={label}
        className="group relative flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-xl hover:shadow-2xl hover:shadow-blue-600/30 transition-all duration-200 border border-blue-400/40 select-none"
      >
        <div className="w-5 h-5 rounded-lg bg-blue-500/60 flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform stroke-[2.5]" />
        </div>
        <span className="tracking-wide whitespace-nowrap">
          {label}
        </span>
      </button>
    </div>
  );
};
