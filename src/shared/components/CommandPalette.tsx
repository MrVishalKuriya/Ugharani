import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Command, 
  FileText, 
  Users, 
  Receipt, 
  ShieldCheck, 
  BarChart3, 
  Settings, 
  QrCode, 
  Plus, 
  FileSpreadsheet, 
  Cloud, 
  Lock, 
  ArrowRight,
  Phone,
  Sparkles,
  X,
  BookOpen
} from 'lucide-react';
import { CustomerEntity, DueEntity } from '../types';
import { formatPartyName, loc, AppLanguage } from '../utils/localeStrings';
import { MainTabType } from './BottomTabBar';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
  customers: CustomerEntity[];
  onNavigateTab: (tab: MainTabType) => void;
  onOpenQrScanner: () => void;
  onOpenAddCustomer: () => void;
  onSelectCustomer?: (customer: CustomerEntity) => void;
  onToggleCloudSync?: () => void;
  onLockApp?: () => void;
}

interface PaletteItem {
  id: string;
  title: string;
  category: 'ACTIONS' | 'NAVIGATION' | 'CUSTOMERS';
  icon: React.ElementType;
  badge?: string;
  shortcut?: string;
  onSelect: () => void;
}

/**
 * CommandPalette
 * Spotlight / Command (Ctrl+K) quick launcher for instant navigation,
 * fast customer searching, and 1-tap merchant actions.
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  language,
  customers,
  onNavigateTab,
  onOpenQrScanner,
  onOpenAddCustomer,
  onSelectCustomer,
  onToggleCloudSync,
  onLockApp,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global Ctrl+K / Cmd+K and Esc listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Trigger open via custom event or parent
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Generate list of items
  const allItems: PaletteItem[] = [
    // Actions
    {
      id: 'action_qr',
      title: loc(language, 'QR કોડ સ્કેન કરો (Scan Payment)', 'QR कोड स्कैन करें (Scan Payment)', 'Scan Payment QR'),
      category: 'ACTIONS',
      icon: QrCode,
      shortcut: 'S',
      onSelect: () => {
        onClose();
        onOpenQrScanner();
      },
    },
    {
      id: 'action_add_party',
      title: loc(language, 'નવો ગ્રાહક / પાર્ટી ઉમેરો', 'नई पार्टी जोड़ें', 'Add New Customer / Party'),
      category: 'ACTIONS',
      icon: Plus,
      shortcut: 'C',
      onSelect: () => {
        onClose();
        onOpenAddCustomer();
      },
    },
    {
      id: 'action_sync',
      title: loc(language, 'ક્લાઉડ સિંક ટોગલ (Cloud Sync)', 'क्लाउड सिंक टॉगल (Cloud Sync)', 'Toggle Real-Time Cloud Sync'),
      category: 'ACTIONS',
      icon: Cloud,
      onSelect: () => {
        onClose();
        onToggleCloudSync?.();
      },
    },
    {
      id: 'action_lock',
      title: loc(language, 'એપ લૉક કરો (PIN Screen)', 'ऐप लॉक करें (PIN Screen)', 'Lock App Now with PIN'),
      category: 'ACTIONS',
      icon: Lock,
      onSelect: () => {
        onClose();
        onLockApp?.();
      },
    },

    // Navigation
    {
      id: 'nav_dues',
      title: loc(language, 'હિસાબ (ખાતાવહી અને લેણાં)', 'हिसाब (बहीखाता एवं देय)', 'Dues & Ledger Workspace'),
      category: 'NAVIGATION',
      icon: FileText,
      shortcut: '1',
      onSelect: () => {
        onClose();
        onNavigateTab('dues');
      },
    },
    {
      id: 'nav_cashbook',
      title: loc(language, 'રોજમેળ (દૈનિક આવક-જાવક)', 'कैशबुक (दैनिक आवक-जावक)', 'Daily Business Cashbook (Aavak / Javak)'),
      category: 'NAVIGATION',
      icon: BookOpen,
      shortcut: '2',
      onSelect: () => {
        onClose();
        onNavigateTab('cashbook');
      },
    },
    {
      id: 'nav_parties',
      title: loc(language, 'પાર્ટી અને ગ્રાહકોની યાદી', 'पार्टी एवं ग्राहक सूची', 'Parties & Customers Directory'),
      category: 'NAVIGATION',
      icon: Users,
      shortcut: '2',
      onSelect: () => {
        onClose();
        onNavigateTab('customers');
      },
    },
    {
      id: 'nav_invoices',
      title: loc(language, 'ઇન્વૉઇસ અને GST બિલિંગ', 'इनवॉइस एवं जीएसटी बिलिंग', 'Invoices & GST Billing'),
      category: 'NAVIGATION',
      icon: Receipt,
      shortcut: '3',
      onSelect: () => {
        onClose();
        onNavigateTab('invoices');
      },
    },
    {
      id: 'nav_verify',
      title: loc(language, 'ચકાસણી કેન્દ્ર (Bank UTR)', 'सत्यापन केंद्र (Bank UTR)', 'Verify Payment Hub & UTR'),
      category: 'NAVIGATION',
      icon: ShieldCheck,
      shortcut: '4',
      onSelect: () => {
        onClose();
        onNavigateTab('check_payment');
      },
    },
    {
      id: 'nav_reports',
      title: loc(language, 'રિપોર્ટ અને સ્ટેટમેન્ટ ઓડિટ', 'रिपोर्ट एवं स्टेटमेंट ऑडिट', 'Reports & Statements Audit'),
      category: 'NAVIGATION',
      icon: BarChart3,
      shortcut: '5',
      onSelect: () => {
        onClose();
        onNavigateTab('billing');
      },
    },
    {
      id: 'nav_settings',
      title: loc(language, 'સેટિંગ્સ અને સિક્યોરિટી', 'सेटिंग्स एवं सुरक्षा', 'Settings & Security'),
      category: 'NAVIGATION',
      icon: Settings,
      shortcut: '6',
      onSelect: () => {
        onClose();
        onNavigateTab('settings');
      },
    },

    // Matching Customers
    ...customers.map(c => ({
      id: `customer_${c.id}`,
      title: `${formatPartyName(c.name, language)} (${c.whatsappNumber})`,
      category: 'CUSTOMERS' as const,
      icon: Users,
      badge: c.city || undefined,
      onSelect: () => {
        onClose();
        if (onSelectCustomer) onSelectCustomer(c);
        else onNavigateTab('customers');
      },
    })),
  ];

  // Filter items by query
  const q = query.toLowerCase().trim();
  const filteredItems = allItems.filter(item => {
    if (!q) return true;
    return item.title.toLowerCase().includes(q);
  });

  // Handle keyboard list navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(filteredItems.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(filteredItems.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = filteredItems[selectedIndex];
      if (current) current.onSelect();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/50 backdrop-blur-md animate-fadeIn"
    >
      <div
        className="w-full max-w-xl bg-white/95 backdrop-blur-2xl rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={loc(
              language,
              'ગ્રાહક, હિસાબ, ઇન્વૉઇસ અથવા આદેશ શોધો... (Type to search)',
              'ग्राहक, हिसाब, इनवॉइस या कार्य खोजें... (Type to search)',
              'Search parties, ledger, invoices, or commands...'
            )}
            className="flex-1 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-50">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              {loc(language, 'કોઈ પરિણામ મળ્યું નથી', 'कोई परिणाम नहीं मिला', 'No results found')}
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => item.onSelect()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'hover:bg-slate-100/80 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold block truncate">{item.title}</span>
                      <span
                        className={`text-[10px] font-medium uppercase tracking-wider block ${
                          isSelected ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.shortcut && (
                      <kbd
                        className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                    <ArrowRight className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-300'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1 py-0.5 rounded bg-white border border-slate-200">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1 py-0.5 rounded bg-white border border-slate-200">↵</kbd> Select</span>
            <span><kbd className="px-1 py-0.5 rounded bg-white border border-slate-200">esc</kbd> Close</span>
          </div>
          <div className="flex items-center gap-1 font-semibold text-blue-600">
            <Sparkles size={12} />
            <span>Ugharani Quick Launcher</span>
          </div>
        </div>
      </div>
    </div>
  );
};
