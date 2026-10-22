import React, { useState } from 'react';
import { useDues } from '../hooks/useDues';
import { CustomerEntity, DueEntity, DueFilter } from '../types';
import { DueItemCard } from './DueItemCard';
import { AddDueModal } from './AddDueModal';
import { EditDueModal } from './EditDueModal';
import { Search, Plus, AlertCircle } from 'lucide-react';
import { t, AppLanguage } from '../../../shared/utils/localeStrings';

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

  const filters: { key: DueFilter; labelGu: string; labelHi: string; labelEn: string; count?: number }[] = [
    { key: 'all', labelGu: 'બધા હિસાબ', labelHi: 'सभी', labelEn: 'All Dues' },
    { key: 'give', labelGu: 'લેવાના (Get)', labelHi: 'लेना है', labelEn: 'Will Get' },
    { key: 'get', labelGu: 'આપવાના (Give)', labelHi: 'देना है', labelEn: 'Will Give' },
    { key: 'overdue', labelGu: 'મુદત વીતી ગઈ', labelHi: 'अतिदेय', labelEn: 'Overdue', count: totals.overdueCount },
    { key: 'pending', labelGu: 'બાકી', labelHi: 'बकाया', labelEn: 'Pending', count: totals.pendingCount },
    { key: 'paid', labelGu: 'ચુકવાઈ ગયેલ', labelHi: 'पूर्ण', labelEn: 'Settled', count: totals.paidCount },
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
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{t('addDueEntry', language)}</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {filters.map(f => {
          const isActive = filter === f.key;
          const label = language === 'gu' ? f.labelGu : language === 'hi' ? f.labelHi : f.labelEn;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{label}</span>
              {f.count !== undefined && f.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {f.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Dues Cards Grid */}
      {dues.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h4 className="text-base font-bold text-slate-800">
            {t('noDuesFound', language)}
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            {searchQuery
              ? (language === 'gu' ? 'તમારી શોધ માટે કોઈ મેળ ખાતો હિસાબ નથી.' : language === 'hi' ? 'आपकी खोज के लिए कोई हिसाब नहीं मिला।' : 'No dues match your search filter.')
              : t('noDuesFoundDesc', language)}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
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
