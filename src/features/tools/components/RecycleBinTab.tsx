import React, { useState, useEffect } from 'react';
import { RecycleBinItem, AppLanguage } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { RotateCcw, Trash2, Users, FileText } from 'lucide-react';
import { loc, formatPartyName } from '../../../shared/utils/localeStrings';

interface RecycleBinTabProps {
  userId: string;
  language: AppLanguage;
  onRestored: () => void;
}

export const RecycleBinTab: React.FC<RecycleBinTabProps> = ({ userId, language, onRestored }) => {
  const [items, setItems] = useState<RecycleBinItem[]>(() => db.getRecycleBin(userId));

  useEffect(() => {
    setItems(db.getRecycleBin(userId));
  }, [userId]);

  const refresh = () => setItems(db.getRecycleBin(userId));

  const handleRestore = (binId: string) => {
    if (db.restoreRecycleBinItem(binId)) {
      refresh();
      onRestored();
    }
  };

  const handleDeleteForever = (binId: string) => {
    db.permanentlyDeleteRecycleBinItem(binId);
    refresh();
  };

  const handleEmptyAll = () => {
    db.emptyRecycleBin(userId);
    refresh();
  };

  return (
    <div className="space-y-3.5">
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs flex items-center justify-between gap-3">
        <div>
          <h4 className="font-bold text-sm text-slate-900">
            {loc(language, 'રિસાઇકલ બિન (કાઢી નાખેલ એન્ટ્રીઓ)', 'रीसायकल बिन (हटाई गई एंट्री)', 'Recycle Bin (Undo Delete)')}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {loc(
              language,
              'ભૂલથી ડિલીટ થયેલા ગ્રાહકો અથવા હિસાબ એન્ટ્રીઓ 1-ક્લિકમાં પાછા લાવો.',
              'गलती से डिलीट हुई पार्टी या हिसाब एंट्री को 1 क्लिक में वापस लाएं।',
              'Restore accidentally deleted parties or ledger entries with one tap.'
            )}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleEmptyAll}
            className="px-3 py-2 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap shrink-0"
          >
            {loc(language, 'બધું ખાલી કરો', 'खाली करें', 'Empty Bin')}
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        {items.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <Trash2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {loc(language, 'રિસાઇકલ બિન ખાલી છે', 'रीसायकल बिन खाली है', 'Recycle Bin is empty')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map(item => (
              <div
                key={item.id}
                className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    {item.kind === 'customer' ? (
                      <Users className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-slate-900 block truncate">
                      {item.kind === 'customer'
                        ? formatPartyName(item.payload?.name || '', language)
                        : `${formatPartyName(item.payload?.customerName || '', language)} · ₹${(Number(item.payload?.amountInRupees) || 0).toLocaleString('en-IN')}`}
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {item.kind === 'customer'
                        ? loc(language, 'પાર્ટી', 'पार्टी', 'Party')
                        : loc(language, 'હિસાબ એન્ટ્રી', 'हिसाब एंट्री', 'Ledger Entry')}
                      {' · '}
                      {item.deletedAt && !isNaN(new Date(item.deletedAt).getTime())
                        ? new Date(item.deletedAt).toLocaleDateString()
                        : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRestore(item.id)}
                    className="px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{loc(language, 'પાછું લાવો', 'वापस लाएं', 'Restore')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteForever(item.id)}
                    className="p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title={loc(language, 'કાયમ માટે કાઢો', 'स्थायी हटाएं', 'Delete permanently')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
