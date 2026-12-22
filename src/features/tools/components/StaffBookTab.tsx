import React, { useState, useEffect, useMemo } from 'react';
import {
  StaffMember,
  StaffAttendanceRecord,
  StaffAttendanceStatus,
  StaffAdvanceRecord,
  AppLanguage,
} from '../../../shared/types';
import { UserCheck, Plus, Phone, IndianRupee, Trash2, Calendar, X, Check } from 'lucide-react';
import { loc } from '../../../shared/utils/localeStrings';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';

interface StaffBookTabProps {
  userId: string;
  language: AppLanguage;
}

const STAFF_KEY = 'ugharani_staff_members_v1_';
const ATT_KEY = 'ugharani_staff_att_v1_';
const ADV_KEY = 'ugharani_staff_adv_v1_';

function loadJson<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJson<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export const StaffBookTab: React.FC<StaffBookTabProps> = ({ userId, language }) => {
  const todayIso = getLocalTodayDateStr();
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [staff, setStaff] = useState<StaffMember[]>(() => loadJson<StaffMember>(`${STAFF_KEY}${userId}`));
  const [attendance, setAttendance] = useState<StaffAttendanceRecord[]>(() =>
    loadJson<StaffAttendanceRecord>(`${ATT_KEY}${userId}`)
  );
  const [advances, setAdvances] = useState<StaffAdvanceRecord[]>(() =>
    loadJson<StaffAdvanceRecord>(`${ADV_KEY}${userId}`)
  );

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');

  const [advanceTargetId, setAdvanceTargetId] = useState<string | null>(null);
  const [advanceAmt, setAdvanceAmt] = useState('');
  const [advanceNote, setAdvanceNote] = useState('');

  useEffect(() => {
    setStaff(loadJson<StaffMember>(`${STAFF_KEY}${userId}`));
    setAttendance(loadJson<StaffAttendanceRecord>(`${ATT_KEY}${userId}`));
    setAdvances(loadJson<StaffAdvanceRecord>(`${ADV_KEY}${userId}`));
  }, [userId]);

  const activeMonth = selectedDate.slice(0, 7); // YYYY-MM

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const member: StaffMember = {
      id: `stf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      name: name.trim(),
      phone: phone.trim(),
      role: role.trim() || loc(language, 'સ્ટાફ', 'स्टाफ', 'Staff'),
      monthlySalary: Math.max(0, Number(monthlySalary) || 0),
      joinedDate: todayIso,
      createdAt: new Date().toISOString(),
    };
    const next = [member, ...staff];
    setStaff(next);
    saveJson(`${STAFF_KEY}${userId}`, next);
    setName('');
    setPhone('');
    setRole('');
    setMonthlySalary('');
    setIsAddOpen(false);
  };

  const handleDeleteStaff = (id: string) => {
    if (advanceTargetId === id) setAdvanceTargetId(null);
    const nextStaff = staff.filter(m => m.id !== id);
    const nextAtt = attendance.filter(a => a.staffId !== id);
    const nextAdv = advances.filter(a => a.staffId !== id);
    setStaff(nextStaff);
    setAttendance(nextAtt);
    setAdvances(nextAdv);
    saveJson(`${STAFF_KEY}${userId}`, nextStaff);
    saveJson(`${ATT_KEY}${userId}`, nextAtt);
    saveJson(`${ADV_KEY}${userId}`, nextAdv);
  };

  const markAttendance = (staffId: string, status: StaffAttendanceStatus) => {
    const existing = attendance.find(a => a.staffId === staffId && a.date === selectedDate);
    const next = existing
      ? attendance.map(a => (a.id === existing.id ? { ...a, status } : a))
      : [
          ...attendance,
          {
            id: `att_${staffId}_${selectedDate}`,
            userId,
            staffId,
            date: selectedDate,
            status,
          },
        ];
    setAttendance(next);
    saveJson(`${ATT_KEY}${userId}`, next);
  };

  const handleAddAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(advanceAmt);
    if (!advanceTargetId || !amt || amt <= 0) return;
    const rec: StaffAdvanceRecord = {
      id: `adv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId,
      staffId: advanceTargetId,
      amount: Math.round(amt),
      date: selectedDate,
      note: advanceNote.trim() || loc(language, 'ઉપાડ / પગાર', 'एडवांस / वेतन', 'Salary Advance'),
      createdAt: new Date().toISOString(),
    };
    const next = [rec, ...advances];
    setAdvances(next);
    saveJson(`${ADV_KEY}${userId}`, next);
    setAdvanceTargetId(null);
    setAdvanceAmt('');
    setAdvanceNote('');
  };

  const handleDeleteAdvance = (advId: string) => {
    const next = advances.filter(a => a.id !== advId);
    setAdvances(next);
    saveJson(`${ADV_KEY}${userId}`, next);
  };

  const summary = useMemo(() => {
    let totalMonthlyPayroll = 0;
    let totalEarnedMonth = 0;
    let totalAdvanceMonth = 0;
    let totalNetPayable = 0;

    staff.forEach(m => {
      totalMonthlyPayroll += m.monthlySalary;
      const monthAtt = attendance.filter(a => a.staffId === m.id && a.date.startsWith(activeMonth));
      const effDays = monthAtt.reduce((s, a) => s + (a.status === 'P' ? 1 : a.status === 'H' ? 0.5 : 0), 0);
      const earned = Math.round((m.monthlySalary / 30) * effDays);
      const monthAdv = advances
        .filter(a => a.staffId === m.id && a.date.startsWith(activeMonth))
        .reduce((s, a) => s + a.amount, 0);
      totalEarnedMonth += earned;
      totalAdvanceMonth += monthAdv;
      totalNetPayable += Math.max(0, earned - monthAdv);
    });

    return {
      totalMonthlyPayroll,
      totalEarnedMonth,
      totalAdvanceMonth,
      netPayable: totalNetPayable,
    };
  }, [staff, attendance, advances, activeMonth]);

  return (
    <div className="space-y-3.5">
      {/* Payroll KPI Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            {loc(language, 'કુલ સ્ટાફ', 'कुल स्टाफ', 'Staff')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5 block">
            {staff.length}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            {loc(language, 'મહિનાનો ઉપાડ', 'मासिक एडवांस', 'Advances')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-amber-700 tabular-nums mt-0.5 block">
            ₹{summary.totalAdvanceMonth.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803D] block">
            {loc(language, 'ચૂકવવાપાત્ર', 'देय वेतन', 'Net Payable')}
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-[#15803D] tabular-nums mt-0.5 block">
            ₹{summary.netPayable.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Date Picker & Add Staff */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-3 py-2">
          <Calendar className="w-4 h-4 text-[#1155CC] shrink-0" />
          <span className="text-xs font-semibold text-slate-600">
            {loc(language, 'હાજરી તારીખ:', 'हाजिरी तारीख:', 'Attendance:')}
          </span>
          <input
            type="date"
            value={selectedDate}
            onChange={e => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="text-xs font-bold text-slate-900 bg-transparent focus:outline-none tabular-nums"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(prev => !prev)}
          className="min-h-[40px] px-4 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {isAddOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>
            {isAddOpen
              ? loc(language, 'બંધ કરો', 'बंद करें', 'Close')
              : loc(language, 'નવો સ્ટાફ ઉમેરો', 'नया स्टाफ जोड़ें', 'Add Staff')}
          </span>
        </button>
      </div>

      {/* Add Staff Form */}
      {isAddOpen && (
        <form
          onSubmit={handleAddStaff}
          className="bg-white rounded-lg border border-blue-200 p-4 shadow-2xs space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={loc(language, 'સ્ટાફનું નામ *', 'कर्मचारी का नाम *', 'Staff name *')}
              className="px-3 py-2 rounded-md border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder={loc(language, 'મોબાઈલ નંબર', 'मोबाइल नंबर', 'Phone number')}
              className="px-3 py-2 rounded-md border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
            <input
              type="text"
              value={role}
              onChange={e => setRole(e.target.value)}
              placeholder={loc(language, 'કામ / હોદ્દો (દા.ત. સેલ્સમેન)', 'पद (उदा. सेल्समैन)', 'Role (e.g. Salesman)')}
              className="px-3 py-2 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
            <input
              type="number"
              min={0}
              required
              value={monthlySalary}
              onChange={e => setMonthlySalary(e.target.value)}
              placeholder={loc(language, 'માસિક પગાર ₹ *', 'मासिक वेतन ₹ *', 'Monthly salary ₹ *')}
              className="px-3 py-2 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-3.5 py-2 rounded-md border border-slate-300 text-xs font-bold text-slate-700"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{loc(language, 'સેવ કરો', 'सेव करें', 'Save Staff')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Staff List */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        {staff.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">
              {loc(language, 'કોઈ સ્ટાફ નોંધાયેલ નથી', 'कोई स्टाफ दर्ज नहीं है', 'No staff members yet')}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {loc(
                language,
                'દૈનિક હાજરી (P/A/H), ઉપાડ અને પગાર ગણતરી માટે સ્ટાફ ઉમેરો.',
                'दैनिक हाजिरी (P/A/H), एडवांस और वेतन गणना के लिए स्टाफ जोड़ें।',
                'Add staff to track daily attendance (P/A/H), advances & salary.'
              )}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {staff.map(member => {
              const todayAtt = attendance.find(a => a.staffId === member.id && a.date === selectedDate)?.status;
              const monthAtt = attendance.filter(a => a.staffId === member.id && a.date.startsWith(activeMonth));
              const presentDays = monthAtt.filter(a => a.status === 'P').length;
              const halfDays = monthAtt.filter(a => a.status === 'H').length;
              const effDays = presentDays + halfDays * 0.5;
              const earned = Math.round((member.monthlySalary / 30) * effDays);
              const advTotal = advances
                .filter(a => a.staffId === member.id && a.date.startsWith(activeMonth))
                .reduce((s, a) => s + a.amount, 0);
              const net = Math.max(0, earned - advTotal);

              return (
                <div key={member.id} className="p-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 truncate">{member.name}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {member.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        ₹{member.monthlySalary.toLocaleString('en-IN')}/{loc(language, 'માસ', 'माह', 'mo')}
                        {' · '}
                        {effDays}d ({activeMonth})
                        {' · '}
                        {loc(language, 'ઉપાડ:', 'एडवांस:', 'Adv:')} ₹{advTotal.toLocaleString('en-IN')}
                        {' · '}
                        <strong className="text-[#15803D]">
                          {loc(language, 'બાકી:', 'देय:', 'Due:')} ₹{net.toLocaleString('en-IN')}
                        </strong>
                      </p>
                    </div>

                    {/* P / A / H Attendance Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(
                        [
                          { code: 'P', label: 'P', active: 'bg-[#15803D] text-white border-[#15803D]', idle: 'text-emerald-700 border-emerald-200 hover:bg-emerald-50' },
                          { code: 'H', label: '½', active: 'bg-amber-500 text-white border-amber-500', idle: 'text-amber-700 border-amber-200 hover:bg-amber-50' },
                          { code: 'A', label: 'A', active: 'bg-[#D92D20] text-white border-[#D92D20]', idle: 'text-rose-700 border-rose-200 hover:bg-rose-50' },
                        ] as const
                      ).map(btn => (
                        <button
                          key={btn.code}
                          type="button"
                          onClick={() => markAttendance(member.id, btn.code)}
                          className={`w-9 h-8 rounded-md border text-xs font-extrabold transition-colors ${
                            todayAtt === btn.code ? btn.active : `bg-white ${btn.idle}`
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setAdvanceTargetId(advanceTargetId === member.id ? null : member.id)}
                        title={loc(language, 'ઉપાડ / પગાર આપો', 'एडवांस दें', 'Give Advance')}
                        className="px-2.5 h-8 rounded-md bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <IndianRupee className="w-3 h-3" />
                        <span className="hidden sm:inline">{loc(language, 'ઉપાડ', 'एडवांस', 'Advance')}</span>
                      </button>

                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="p-2 rounded-md text-slate-500 hover:text-[#1155CC] hover:bg-blue-50"
                          title="Call"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(member.id)}
                        className="p-2 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Advance Entry Bar + Monthly Advances List */}
                  {advanceTargetId === member.id && (
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <form
                        onSubmit={handleAddAdvance}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="number"
                          min={1}
                          required
                          value={advanceAmt}
                          onChange={e => setAdvanceAmt(e.target.value)}
                          placeholder="₹ Amount"
                          className="w-28 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                        />
                        <input
                          type="text"
                          value={advanceNote}
                          onChange={e => setAdvanceNote(e.target.value)}
                          placeholder={loc(language, 'નોંધ (વૈકલ્પિક)', 'नोट (वैकल्पिक)', 'Note (optional)')}
                          className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold"
                        >
                          {loc(language, 'ઉપાડ નોંધો', 'जोड़ें', 'Save')}
                        </button>
                      </form>

                      {advances.filter(a => a.staffId === member.id && a.date.startsWith(activeMonth)).length > 0 && (
                        <div className="space-y-1">
                          {advances
                            .filter(a => a.staffId === member.id && a.date.startsWith(activeMonth))
                            .map(adv => (
                              <div
                                key={adv.id}
                                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200/70 text-[11px]"
                              >
                                <span className="text-slate-700 truncate">
                                  <strong className="tabular-nums">₹{adv.amount.toLocaleString('en-IN')}</strong> · {adv.date} · {adv.note}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAdvance(adv.id)}
                                  className="text-slate-400 hover:text-rose-600 p-0.5 shrink-0"
                                  title={loc(language, 'કાઢો', 'हटाएं', 'Delete advance')}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
