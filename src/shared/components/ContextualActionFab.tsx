import React from 'react';
import { UserPlus, Plus, Receipt, ShieldCheck } from 'lucide-react';
import { MainTabType } from './BottomTabBar';
import { loc } from '../utils/localeStrings';

interface ContextualActionFabProps {
  activeTab: MainTabType;
  language: 'gu' | 'hi' | 'en';
  hidden?: boolean;
  onAddCustomer: () => void;
  onAddDue: () => void;
  onAddInvoice: () => void;
  onVerifyPayment: () => void;
}

/**
 * ContextualActionFab
 * Adaptive floating action button floating above MobileDock on mobile/Android.
 */
export const ContextualActionFab: React.FC<ContextualActionFabProps> = ({
  activeTab,
  language,
  hidden = false,
  onAddCustomer,
  onAddDue,
  onAddInvoice,
  onVerifyPayment,
}) => {
  if (hidden || activeTab === 'settings' || activeTab === 'cashbook') return null;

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
    <div id="tour-contextual-fab" className="fixed bottom-[76px] right-3 sm:right-6 z-20 pointer-events-none">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="pointer-events-auto group relative flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg bg-[#1155CC] hover:bg-blue-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-lg transition-all duration-150 border border-blue-500/40 select-none"
      >
        <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform stroke-[2.5]" />
        </div>
        <span className="tracking-wide whitespace-nowrap">
          {label}
        </span>
      </button>
    </div>
  );
};
