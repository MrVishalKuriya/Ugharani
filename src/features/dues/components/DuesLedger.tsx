import React, { useState } from 'react';
import { useDues } from '../hooks/useDues';
import { CustomerEntity, DueEntity, DueFilter } from '../types';
import { DueItemCard } from './DueItemCard';
import { AddDueModal } from './AddDueModal';
import { EditDueModal } from './EditDueModal';
import { Search, Plus, AlertCircle, Sparkles } from 'lucide-react';
import { t, AppLanguage } from '../../../shared/utils/localeStrings';
import { AnimatedTabs, TabItem } from '../../../shared/components/AnimatedTabs';
import { MagneticButton } from '../../../shared/components/MagneticButton';

interface DuesLedgerProps {
  userId: string;
  customers: CustomerEntity[];
  onShowQr: (due: DueEntity) => void;
  language: AppLanguage;
}

export const DuesLedger: React.FC<DuesLedgerProps> = ({
  userId,
  customers,
  onShowQr,
  language,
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

  const filterTabs: TabItem<DueFilter>[] = [
    { id: 'all', label: language === 'gu' ? 'બધા હિસાબ' : language === 'hi' ? 'सभी' : 'All Dues' },
    { id: 'give', label: language === 'gu' ? 'લેવાના (Get)' : language === 'hi' ? 'लेना है' : 'Will Get' },
    { id: 'get', label: language === 'gu' ? 'આપવાના (Give)' : language === 'hi' ? 'देना है' : 'Will Give' },
    { id: 'overdue', label: language === 'gu' ? 'મુદત વીતી ગઈ' : language === 'hi' ? 'अतिदेय' : 'Overdue', badge: totals.overdueCount },
    { id: 'pending', label: language === 'gu' ? 'બાકી' : language === 'hi' ? 'बकाया' : 'Pending', badge: totals.pendingCount },
    { id: 'paid', label: language === 'gu' ? 'ચુકવાઈ ગયેલ' : language === 'hi' ? 'पूर्ण' : 'Settled', badge: totals.paidCount },
  ];

  return (
    <div className="space-y-4">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={t('searchDuesPlaceholder', language)}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs transition-all"
          />
        </div>

        <MagneticButton
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-bold shadow-md hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addDueEntry', language)}</span>
        </MagneticButton>
      </div>

      {/* ReactBits Animated Segmented Filter Bar */}
      <div className="w-full overflow-x-auto pb-1 scrollbar-none">
        <AnimatedTabs<DueFilter>
          tabs={filterTabs}
          activeTab={filter}
          onChange={newFilter => setFilter(newFilter)}
        />
      </div>

      {/* Dues Cards Grid */}
      {dues.length === 0 ? (
        <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-slate-200/90 p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-3 border border-blue-200/60 shadow-xs">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h4 className="text-base font-extrabold text-slate-800">
            {t('noDuesFound', language)}
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            {searchQuery
              ? (language === 'gu' ? 'તમારી શોધ માટે કોઈ મેળ ખાતો હિસાબ નથી.' : language === 'hi' ? 'आपकी खोज के लिए कोई हिसाब नहीं मिला।' : 'No dues match your search filter.')
              : t('noDuesFoundDesc', language)}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 active:scale-95 shadow-md transition-all"
          >
            {t('addDueEntry', language)}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {dues.map(due => (
            <DueItemCard
              key={due.id}
              due={due}
              onMarkPaid={dueId => markDueAsPaid(dueId)}
              onShowQr={dueItem => onShowQr(dueItem)}
              onEdit={dueItem => setEditingDue(dueItem)}
              onDelete={dueId => deleteDue(dueId)}
              language={language}
            />
          ))}
        </div>
      )}

      {/* Add Due Modal */}
      <AddDueModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={formData => addDue(formData)}
        customers={customers}
        language={language}
      />

      {/* Edit Due Modal */}
      {editingDue && (
        <EditDueModal
          isOpen={Boolean(editingDue)}
          due={editingDue}
          language={language}
          onUpdate={updated => {
            updateDue(updated);
            setEditingDue(null);
          }}
          onClose={() => setEditingDue(null)}
        />
      )}
    </div>
  );
};
