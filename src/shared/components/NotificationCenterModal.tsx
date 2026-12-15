import React, { useMemo, useState } from 'react';
import {
  X,
  Bell,
  BellRing,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  Volume2,
  VolumeX,
  CheckCheck,
  Trash2,
  UserPlus,
  ArrowDownLeft,
  Send,
} from 'lucide-react';
import { DueEntity } from '../types';
import { AppLanguage, formatPartyName, loc } from '../utils/localeStrings';
import {
  KhataNotificationItem,
  NotificationSettings,
  formatRelativeTime,
  getBrowserNotificationPermission,
} from '../utils/notifications';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
  notifications: KhataNotificationItem[];
  overdueDues: DueEntity[];
  todayDues: DueEntity[];
  settings: NotificationSettings;
  onRequestBrowserPermission: () => Promise<void>;
  onToggleSound: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onSendTestNotification: () => void;
  onRemindDueWhatsApp: (due: DueEntity) => void;
  onMarkDuePaid: (dueId: string) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  language,
  notifications,
  overdueDues,
  todayDues,
  settings,
  onRequestBrowserPermission,
  onToggleSound,
  onMarkAllRead,
  onClearAll,
  onSendTestNotification,
  onRemindDueWhatsApp,
  onMarkDuePaid,
}) => {
  const [activeTab, setActiveTab] = useState<'reminders' | 'activity'>('reminders');
  const permission = getBrowserNotificationPermission();

  const totalReminders = overdueDues.length + todayDues.length;
  const unreadActivity = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  if (!isOpen) return null;

  const getActivityIcon = (type: KhataNotificationItem['type']) => {
    switch (type) {
      case 'payment_received':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'party_added':
        return <UserPlus className="w-4 h-4 text-[#1155CC]" />;
      case 'reminder_sent':
        return <MessageCircle className="w-4 h-4 text-emerald-600" />;
      case 'entry_added':
        return <ArrowDownLeft className="w-4 h-4 text-[#1155CC]" />;
      default:
        return <Bell className="w-4 h-4 text-[#1155CC]" />;
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-end sm:p-4 bg-slate-900/55 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white w-full h-[92vh] sm:h-[86vh] sm:max-w-md flex flex-col rounded-t-lg sm:rounded-lg shadow-2xl border border-slate-200 overflow-hidden">
        {/* Khatabook Blue Header */}
        <div className="bg-[#1155CC] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-md bg-white/15 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base leading-tight truncate">
                {loc(
                  language,
                  'નોટિફિકેશન અને ઉઘરાણી એલર્ટ',
                  'नोटिफिकेशन और रिमाइंडर अलर्ट',
                  'Notifications & Reminders'
                )}
              </h3>
              <p className="text-[11px] text-blue-100 truncate mt-0.5 tabular-nums">
                {loc(
                  language,
                  `${totalReminders} રિમાઇન્ડર · ${notifications.length} પ્રવૃત્તિ`,
                  `${totalReminders} रिमाइंडर · ${notifications.length} गतिविधि`,
                  `${totalReminders} due alerts · ${notifications.length} updates`
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="w-9 h-9 rounded-md hover:bg-white/15 flex items-center justify-center text-white/90 shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser Push & Sound Controls Bar */}
        <div className="px-3.5 py-2.5 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-2">
            {permission === 'granted' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {loc(language, 'નોટિફિકેશન ચાલુ', 'नोटिफिकेशन चालू', 'Alerts ON')}
              </span>
            ) : (
              <button
                type="button"
                onClick={onRequestBrowserPermission}
                className="px-2.5 py-1.5 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>
                  {loc(
                    language,
                    'ફોન નોટિફિકેશન ચાલુ કરો',
                    'फ़ोन नोटिफिकेशन चालू करें',
                    'Enable Push Alerts'
                  )}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              title={settings.soundEnabled ? 'Sound ON' : 'Sound OFF'}
              className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-[#1155CC] transition-colors"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#1155CC]" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onSendTestNotification}
            className="px-2.5 py-1.5 rounded-md bg-white hover:bg-blue-50 text-[#1155CC] border border-blue-200 text-xs font-bold inline-flex items-center gap-1 transition-colors"
          >
            <Send className="w-3 h-3" />
            <span>{loc(language, 'ટેસ્ટ એલર્ટ', 'टेस्ट अलर्ट', 'Test Alert')}</span>
          </button>
        </div>

        {/* Segmented Tabs: Due Reminders vs Activity */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-white shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('reminders')}
            className={`py-2.5 px-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'reminders'
                ? 'border-[#1155CC] text-[#1155CC] bg-blue-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>
              {loc(language, 'ઉઘરાણી રિમાઇન્ડર', 'बकाया रिमाइंडर', 'Payment Alerts')}
            </span>
            {totalReminders > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold tabular-nums">
                {totalReminders}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`py-2.5 px-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'activity'
                ? 'border-[#1155CC] text-[#1155CC] bg-blue-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{loc(language, 'તાજેતરની પ્રવૃત્તિ', 'हाल की गतिविधि', 'Activity Log')}</span>
            {unreadActivity > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-[#1155CC] text-white text-[10px] font-extrabold tabular-nums">
                {unreadActivity}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50/70 p-3.5 space-y-3">
          {activeTab === 'reminders' ? (
            totalReminders === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="font-bold text-sm text-slate-800">
                  {loc(
                    language,
                    'કોઈ બાકી મુદત વીતેલ ઉઘરાણી નથી!',
                    'कोई अतिदेय बकाया नहीं है!',
                    'All caught up — no overdue dues!'
                  )}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {loc(
                    language,
                    'જ્યારે કોઈ ગ્રાહકની ચુકવણીની તારીખ આવશે ત્યારે અહીં તરત જ નોટિફિકેશન દેખાશે.',
                    'जब किसी ग्राहक की भुगतान तिथि आएगी, तो यहाँ तुरंत अलर्ट दिखेगा।',
                    'Upcoming due dates and overdue payment alerts will automatically appear here.'
                  )}
                </p>
              </div>
            ) : (
              <>
                {overdueDues.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 flex items-center gap-1.5 px-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>
                        {loc(
                          language,
                          `મુદત વીતેલ ઉઘરાણી (${overdueDues.length})`,
                          `अतिदेय बकाया (${overdueDues.length})`,
                          `Overdue Collection (${overdueDues.length})`
                        )}
                      </span>
                    </div>

                    {overdueDues.map((due) => (
                      <div
                        key={due.id}
                        className="bg-white border border-rose-200 rounded-lg p-3 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h5 className="font-bold text-sm text-slate-900 truncate">
                              {formatPartyName(due.customerName, language)}
                            </h5>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {due.customerPhone} ·{' '}
                              <span className="text-rose-600 font-semibold">
                                {loc(language, 'તારીખ:', 'तिथि:', 'Due:')} {due.dueDate}
                              </span>
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-extrabold text-sm text-rose-600 tabular-nums">
                              ₹{due.amountInRupees.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => onRemindDueWhatsApp(due)}
                            className="flex-1 min-h-[34px] px-2.5 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>
                              {loc(
                                language,
                                'WhatsApp રિમાઇન્ડર',
                                'WhatsApp रिमाइंडर',
                                'Send Reminder'
                              )}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onMarkDuePaid(due.id)}
                            className="min-h-[34px] px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{loc(language, 'ચુકવાયું', 'पूर्ण', 'Paid')}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {todayDues.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1155CC] flex items-center gap-1.5 px-0.5">
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>
                        {loc(
                          language,
                          `આજની ઉઘરાણી (${todayDues.length})`,
                          `आज का बकाया (${todayDues.length})`,
                          `Due Today (${todayDues.length})`
                        )}
                      </span>
                    </div>

                    {todayDues.map((due) => (
                      <div
                        key={due.id}
                        className="bg-white border border-blue-200 rounded-lg p-3 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h5 className="font-bold text-sm text-slate-900 truncate">
                              {formatPartyName(due.customerName, language)}
                            </h5>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {due.customerPhone}
                            </p>
                          </div>
                          <div className="font-extrabold text-sm text-emerald-600 tabular-nums shrink-0">
                            ₹{due.amountInRupees.toLocaleString('en-IN')}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => onRemindDueWhatsApp(due)}
                            className="flex-1 min-h-[34px] px-2.5 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>
                              {loc(language, 'યાદ અપાવો', 'याद दिलाएं', 'Remind')}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onMarkDuePaid(due.id)}
                            className="min-h-[34px] px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{loc(language, 'ચુકવાયું', 'पूर्ण', 'Paid')}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )
          ) : notifications.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="font-bold text-sm text-slate-800">
                {loc(
                  language,
                  'હજી સુધી કોઈ નોટિફિકેશન નથી',
                  'अभी तक कोई नोटिफिकेशन नहीं है',
                  'No activity notifications yet'
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                {loc(
                  language,
                  'દરેક નવી એન્ટ્રી, ચુકવણી અને રિમાઇન્ડરની નોંધ અહીં આપમેળે બનશે.',
                  'हर नई एंट्री, भुगतान और रिमाइंडर की सूचना यहाँ दिखेगी।',
                  'Every payment received, ledger entry, and reminder appears here automatically.'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white border rounded-lg p-3 flex items-start gap-3 transition-colors ${
                    item.read ? 'border-slate-200' : 'border-blue-300 bg-blue-50/25'
                  }`}
                >
                  <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                        {item.title}
                      </h5>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                        {formatRelativeTime(item.createdAt, language)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {unreadActivity > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-bold text-[#1155CC] hover:text-blue-800 inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{loc(language, 'બધું વાંચેલું', 'सब पढ़ा हुआ', 'Mark all read')}</span>
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{loc(language, 'સાફ કરો', 'साफ़ करें', 'Clear')}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-md transition-colors"
          >
            {loc(language, 'બંધ કરો', 'बंद करें', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
