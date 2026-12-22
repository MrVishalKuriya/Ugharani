import React, { useMemo, useState, useEffect } from 'react';
import { CustomerEntity, DueEntity, AppLanguage } from '../../../shared/types';
import { BellRing, MessageCircle, MessageSquare, Phone, CheckCircle2, Users } from 'lucide-react';
import { formatPartyName, loc } from '../../../shared/utils/localeStrings';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';

interface BulkRemindersTabProps {
  userId: string;
  customers: CustomerEntity[];
  customerBalances: Map<string, number>;
  dues: DueEntity[];
  merchantName: string;
  language: AppLanguage;
}

export const BulkRemindersTab: React.FC<BulkRemindersTabProps> = ({
  userId,
  customers,
  customerBalances,
  dues,
  merchantName,
  language,
}) => {
  const todayIso = getLocalTodayDateStr();
  const storageKey = `ugharani_bulk_sent_${userId}_${todayIso}`;

  const [sentIds, setSentIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setSentIds(Array.isArray(parsed) ? parsed : []);
    } catch {
      setSentIds([]);
    }
  }, [storageKey]);

  const markSent = (customerId: string) => {
    setSentIds(prev => {
      if (prev.includes(customerId)) return prev;
      const next = [...prev, customerId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const pendingParties = useMemo(() => {
    return customers
      .map(c => {
        const balance = customerBalances.get(c.id) || 0;
        const oldestDue = dues
          .filter(d => d.customerId === c.id && d.transactionType === 'GIVE' && d.status !== 'paid')
          .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))[0];
        return { customer: c, balance, oldestDueDate: oldestDue?.dueDate };
      })
      .filter(row => row.balance > 0)
      .sort((a, b) => b.balance - a.balance);
  }, [customers, customerBalances, dues]);

  const totalPending = pendingParties.reduce((s, r) => s + r.balance, 0);
  const remindedCount = pendingParties.filter(r => sentIds.includes(r.customer.id)).length;

  const buildMsg = (name: string, balance: number) =>
    language === 'gu'
      ? `નમસ્તે ${name} જી, ${merchantName} તરફથી યાદ અપાવવા માટે: આપના ખાતામાં ₹${balance.toLocaleString('en-IN')} બાકી છે. કૃપા કરીને સમયસર ચુકવણી કરશો.`
      : language === 'hi'
      ? `नमस्ते ${name} जी, ${merchantName} की ओर से अनुस्मारक: आपके खाते में ₹${balance.toLocaleString('en-IN')} बकाया है। कृपया शीघ्र भुगतान करें।`
      : `Hello ${name}, gentle reminder from ${merchantName}: your pending balance is ₹${balance.toLocaleString('en-IN')}. Please settle soon. Thank you!`;

  const handleWhatsApp = (c: CustomerEntity, balance: number) => {
    const cleanPhone = (c.whatsappNumber || '').replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const msg = buildMsg(formatPartyName(c.name, language), balance);
    const targetUrl = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    markSent(c.id);
  };

  const handleSms = (c: CustomerEntity, balance: number) => {
    const msg = buildMsg(formatPartyName(c.name, language), balance);
    window.location.href = `sms:${c.whatsappNumber}?body=${encodeURIComponent(msg)}`;
    markSent(c.id);
  };

  return (
    <div className="space-y-3.5">
      {/* Collection Queue Summary */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-blue-50 text-[#1155CC] flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">
              {loc(language, 'આજની ઉઘરાણી યાદી', 'आज की वसूली सूची', 'Daily Collection Queue')}
            </h4>
            <p className="text-xs text-slate-500 tabular-nums">
              {pendingParties.length} {loc(language, 'પાર્ટી', 'पार्टी', 'parties')} · ₹{totalPending.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#15803D] text-xs font-extrabold tabular-nums">
          {remindedCount}/{pendingParties.length}{' '}
          {loc(language, 'મોકલાયા', 'भेजे गए', 'reminded')}
        </span>
      </div>

      {/* Queue List */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        {pendingParties.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {loc(language, 'કોઈ બાકી ઉઘરાણી નથી!', 'कोई बकाया वसूली नहीं!', 'All collections are settled!')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingParties.map(({ customer, balance, oldestDueDate }) => {
              const isSent = sentIds.includes(customer.id);
              const displayName = formatPartyName(customer.name, language);
              return (
                <div
                  key={customer.id}
                  className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                    isSent ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-slate-900 truncate">{displayName}</span>
                      {isSent && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {loc(language, 'મોકલાયું', 'भेजा गया', 'Sent')}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {customer.whatsappNumber}
                      {oldestDueDate && ` · ${oldestDueDate}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <span className="font-extrabold text-sm text-[#15803D] tabular-nums mr-1">
                      ₹{balance.toLocaleString('en-IN')}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleWhatsApp(customer, balance)}
                      className="px-2.5 py-1.5 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSms(customer, balance)}
                      className="p-2 rounded-md bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200"
                      title="SMS"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>

                    <a
                      href={`tel:${customer.whatsappNumber}`}
                      onClick={() => markSent(customer.id)}
                      className="p-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Call"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
