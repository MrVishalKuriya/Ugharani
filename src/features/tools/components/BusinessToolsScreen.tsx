import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CustomerEntity, DueEntity, AppLanguage } from '../../../shared/types';
import { Package, UserCheck, BellRing, Trash2 } from 'lucide-react';
import { loc } from '../../../shared/utils/localeStrings';
import { StockBookTab } from './StockBookTab';
import { StaffBookTab } from './StaffBookTab';
import { BulkRemindersTab } from './BulkRemindersTab';
import { RecycleBinTab } from './RecycleBinTab';

type ToolsTabId = 'stock' | 'staff' | 'reminders' | 'bin';

interface BusinessToolsScreenProps {
  userId: string;
  merchantName: string;
  customers: CustomerEntity[];
  customerBalances: Map<string, number>;
  dues: DueEntity[];
  language: AppLanguage;
  onDataRestored: () => void;
}

export const BusinessToolsScreen: React.FC<BusinessToolsScreenProps> = ({
  userId,
  merchantName,
  customers,
  customerBalances,
  dues,
  language,
  onDataRestored,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ToolsTabId) || 'stock';
  const [activeTab, setActiveTab] = useState<ToolsTabId>(
    ['stock', 'staff', 'reminders', 'bin'].includes(initialTab) ? initialTab : 'stock'
  );

  useEffect(() => {
    const param = searchParams.get('tab') as ToolsTabId;
    if (param && ['stock', 'staff', 'reminders', 'bin'].includes(param)) {
      setActiveTab(param);
    }
  }, [searchParams]);

  const handleSelectTab = (id: ToolsTabId) => {
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const tabs: { id: ToolsTabId; icon: React.ElementType; label: string }[] = [
    { id: 'stock', icon: Package, label: loc(language, 'સ્ટોક બુક', 'स्टॉक बुक', 'Stock Book') },
    { id: 'staff', icon: UserCheck, label: loc(language, 'સ્ટાફ બુક', 'स्टाफ बुक', 'Staff Book') },
    { id: 'reminders', icon: BellRing, label: loc(language, 'ઉઘરાણી ક્યૂ', 'वसूली कतार', 'Reminders') },
    { id: 'bin', icon: Trash2, label: loc(language, 'રિસાઇકલ બિન', 'रीसायकल बिन', 'Recycle Bin') },
  ];

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Header + 4-Tool Switcher */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs space-y-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
            {loc(language, 'બિઝનેસ ટૂલ્સ (Khatabook Suite)', 'बिजनेस टूल्स (Khatabook Suite)', 'Business Tools Suite')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {loc(
              language,
              'સ્ટોક મેનેજમેન્ટ, સ્ટાફ હાજરી અને પગાર, બલ્ક રિમાઇન્ડર અને રિસાઇકલ બિન',
              'स्टॉक मैनेजमेंट, स्टाफ हाजिरी व वेतन, बल्क रिमाइंडर और रीसायकल बिन',
              'Stock inventory, staff attendance & payroll, bulk reminders & recycle bin'
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTab(t.id)}
                className={`min-h-[40px] px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-[#1155CC] text-white border-[#1155CC] shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'stock' && <StockBookTab userId={userId} language={language} />}
      {activeTab === 'staff' && <StaffBookTab userId={userId} language={language} />}
      {activeTab === 'reminders' && (
        <BulkRemindersTab
          userId={userId}
          customers={customers}
          customerBalances={customerBalances}
          dues={dues}
          merchantName={merchantName}
          language={language}
        />
      )}
      {activeTab === 'bin' && (
        <RecycleBinTab userId={userId} language={language} onRestored={onDataRestored} />
      )}
    </div>
  );
};
