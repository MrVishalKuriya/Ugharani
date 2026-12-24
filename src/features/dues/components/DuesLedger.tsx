import React, { useState, useEffect } from 'react';
import { useDues } from '../hooks/useDues';
import { CustomerEntity, DueEntity, DueFilter } from '../types';
import { DueItemCard } from './DueItemCard';
import { AddDueModal } from './AddDueModal';
import { EditDueModal } from './EditDueModal';
import { Search, Plus, AlertCircle } from 'lucide-react';
import { t, AppLanguage } from '../../../shared/utils/localeStrings';
import { AnimatedTabs, TabItem } from '../../../shared/components/AnimatedTabs';
import { GoogleAdBanner } from '../../../shared/components/GoogleAdBanner';

interface DuesLedgerProps {
  userId: string;
  customers: CustomerEntity[];
  isPro?: boolean;
  onShowQr: (due: DueEntity) => void;
  onOpenCustomer?: (customer: CustomerEntity) => void;
  language: AppLanguage;
  externalFilter?: DueFilter;
  onFilterChange?: (filter: DueFilter) => void;
  onDueEvent?: (event: {
    kind: 'entry_added' | 'payment_received';
    customerName: string;
    customerPhone?: string;
    amount: number;
    transactionType?: 'GIVE' | 'GET';
    dueId?: string;
  }) => void;
}

export const DuesLedger: React.FC<DuesLedgerProps> = ({
  userId,
  customers,
  isPro = false,
  onShowQr,
  onOpenCustomer,
  language,
  externalFilter,
  onFilterChange,
  onDueEvent,
}) => {
  const {
    dues,
    totals,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    addDue,
    updateDue,
    markDueAsPaid,
    deleteDue,
  } = useDues(userId);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDue, setEditingDue] = useState<DueEntity | null>(null);

  // Keep internal filter synced when parent summary card triggers a filter change
  useEffect(() => {
    if (externalFilter && externalFilter !== filter) {
      setFilter(externalFilter);
    }
  }, [externalFilter]);

  const handleSelectFilter = (next: DueFilter) => {
    setFilter(next);
    onFilterChange?.(next);
  };

  const filterTabs: TabItem<DueFilter>[] = [
    { id: 'all', label: language === 'gu' ? 'બધા હિસાબ' : language === 'hi' ? 'सभी' : 'All Dues' },
    { id: 'give', label: language === 'gu' ? 'લેવાના' : language === 'hi' ? 'लेना है' : "You'll Get" },
    { id: 'get', label: language === 'gu' ? 'આપવાના' : language === 'hi' ? 'देना है' : "You'll Give" },
    { id: 'overdue', label: language === 'gu' ? 'મુદત વીતી' : language === 'hi' ? 'अतिदेय' : 'Overdue', badge: totals.overdueCount },
    { id: 'pending', label: language === 'gu' ? 'બાકી' : language === 'hi' ? 'बकाया' : 'Pending', badge: totals.pendingCount },
    { id: 'paid', label: language === 'gu' ? 'ચુકવાઈ ગયેલ' : language === 'hi' ? 'पूर्ण' : 'Settled', badge: totals.paidCount },
  ];

  return (
    <div className="space-y-3.5">
      {/* Search and Primary Khatabook Add Entry Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t('searchDuesPlaceholder', language)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1155CC] hover:bg-blue-700 active:scale-[0.99] text-white rounded-md text-sm font-bold shadow-xs whitespace-nowrap transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addDueEntry', language)}</span>
        </button>
      </div>

      {/* Crisp Segmented Filter Tabs */}
      <div className="w-full overflow-x-auto pb-1 scrollbar-none">
        <AnimatedTabs<DueFilter>
          tabs={filterTabs}
          activeTab={filter}
          onChange={handleSelectFilter}
        />
      </div>

      {/* Google AdSense / Sponsored Banner */}
      <GoogleAdBanner language={language} isPro={isPro} adSlot="ugharani_dues_feed" />

      {/* Dues Entries Grid */}
      {dues.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-10 text-center shadow-2xs">
          <div className="w-12 h-12 rounded-md bg-blue-50 text-[#1155CC] flex items-center justify-center mx-auto mb-3 border border-blue-200/70">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-800">
            {t('noDuesFound', language)}
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            {searchQuery
              ? language === 'gu'
                ? 'તમારી શોધ માટે કોઈ મેળ ખાતો હિસાબ નથી.'
                : language === 'hi'
                ? 'आपकी खोज के लिए कोई हिसाब नहीं मिला।'
                : 'No dues match your search filter.'
              : t('noDuesFoundDesc', language)}
          </p>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 bg-[#1155CC] text-white rounded-md text-xs font-bold hover:bg-blue-700 transition-colors"
          >
            + {t('addDueEntry', language)}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {dues.map((due) => (
            <DueItemCard
              key={due.id}
              due={due}
              onCardClick={() => {
                const cust = customers.find(c => c.id === due.customerId);
                if (cust && onOpenCustomer) onOpenCustomer(cust);
              }}
              onMarkPaid={(dueId) => {
                markDueAsPaid(dueId);
                onDueEvent?.({
                  kind: 'payment_received',
                  customerName: due.customerName,
                  customerPhone: due.customerPhone,
                  amount: due.amountInRupees,
                  transactionType: due.transactionType,
                });
              }}
              onShowQr={(dueItem) => onShowQr(dueItem)}
              onEdit={(dueItem) => setEditingDue(dueItem)}
              onDelete={(dueId) => deleteDue(dueId)}
              language={language}
            />
          ))}
        </div>
      )}

      {/* Add Due Modal */}
      <AddDueModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={(formData) => {
          const createdDue = addDue(formData);
          const party = customers.find((c) => c.id === formData.customerId);
          onDueEvent?.({
            kind: 'entry_added',
            customerName: party?.name || formData.customerName || createdDue.customerName || 'Party',
            customerPhone: party?.whatsappNumber || formData.customerPhone || createdDue.customerPhone,
            amount: formData.amountInRupees,
            transactionType: formData.transactionType,
            dueId: createdDue.id,
          });
        }}
        customers={customers}
        language={language}
      />

      {/* Edit Due Modal */}
      {editingDue && (
        <EditDueModal
          isOpen={Boolean(editingDue)}
          due={editingDue}
          language={language}
          onUpdate={(updated) => {
            updateDue(updated);
            setEditingDue(null);
          }}
          onClose={() => setEditingDue(null)}
        />
      )}
    </div>
  );
};
