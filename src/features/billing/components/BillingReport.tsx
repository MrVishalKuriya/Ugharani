import React, { useMemo, useState } from 'react';
import { DueEntity, PaymentRecordEntity, CustomerEntity } from '../../../shared/types';
import {
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  TrendingUp,
  Wallet,
  Crown,
  Lock,
  FileCode2,
  Printer,
  Percent,
  AlertTriangle,
  MessageCircle,
  BarChart3,
} from 'lucide-react';
import { loc, formatPartyName, AppLanguage } from '../../../shared/utils/localeStrings';
import { CountUp } from '../../../shared/components/CountUp';
import { computePortfolioLedger } from '../../../shared/utils/ledgerCalculations';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';

interface BillingReportProps {
  dues: DueEntity[];
  payments: PaymentRecordEntity[];
  customers: CustomerEntity[];
  language: AppLanguage;
  isPro?: boolean;
  merchantName?: string;
  merchantPhone?: string;
  onOpenProModal?: () => void;
}

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toTallyDate(isoDate: string): string {
  const clean = (isoDate || '').replace(/[^0-9]/g, '');
  return clean.length >= 8 ? clean.slice(0, 8) : getLocalTodayDateStr().replace(/-/g, '');
}

function daysBetweenDates(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`);
  const to = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / 86400000));
}

const RATE_PRESETS = [12, 18, 24, 36];

export const BillingReport: React.FC<BillingReportProps> = ({
  dues,
  payments,
  customers,
  language,
  isPro = false,
  merchantName,
  merchantPhone,
  onOpenProModal,
}) => {
  const [annualRate, setAnnualRate] = useState<number>(18);
  const todayIso = getLocalTodayDateStr();

  const portfolio = useMemo(
    () => computePortfolioLedger(customers, dues),
    [customers, dues]
  );

  const totalReceivable = portfolio.totalYouWillGet;
  const totalCollected = payments.reduce((sum, p) => sum + p.amountRupees, 0);
  const totalPayable = portfolio.totalYouWillGive;

  const unpaidReceivables = useMemo(
    () => dues.filter(d => d.transactionType === 'GIVE' && d.status !== 'paid' && d.amountInRupees > 0),
    [dues]
  );

  // Due Aging buckets: 0-15, 16-30, 31-60, 60+ days
  const agingAnalysis = useMemo(() => {
    const buckets = [
      { key: '0-15', label: loc(language, '0–15 દિવસ', '0–15 दिन', '0–15 Days'), color: 'bg-emerald-500', text: 'text-emerald-700', amount: 0, count: 0 },
      { key: '16-30', label: loc(language, '16–30 દિવસ', '16–30 दिन', '16–30 Days'), color: 'bg-blue-500', text: 'text-blue-700', amount: 0, count: 0 },
      { key: '31-60', label: loc(language, '31–60 દિવસ', '31–60 दिन', '31–60 Days'), color: 'bg-amber-500', text: 'text-amber-700', amount: 0, count: 0 },
      { key: '60+', label: loc(language, '60+ દિવસ (જોખમ)', '60+ दिन (जोखिम)', '60+ Days (High Risk)'), color: 'bg-rose-500', text: 'text-rose-700', amount: 0, count: 0 },
    ];

    let totalAgingAmount = 0;
    unpaidReceivables.forEach(d => {
      const refDate = d.dueDate || d.createdAt || todayIso;
      const ageDays = daysBetweenDates(refDate, todayIso);
      const idx = ageDays <= 15 ? 0 : ageDays <= 30 ? 1 : ageDays <= 60 ? 2 : 3;
      buckets[idx].amount += d.amountInRupees;
      buckets[idx].count += 1;
      totalAgingAmount += d.amountInRupees;
    });

    return {
      buckets,
      totalAgingAmount,
      highRiskAmount: buckets[3].amount,
      highRiskCount: buckets[3].count,
    };
  }, [unpaidReceivables, todayIso, language]);

  // Simple Interest / Late-Fee Recovery rows per overdue receivable
  const interestReport = useMemo(() => {
    const safeRate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
    const rows = unpaidReceivables
      .map(d => {
        const overdueDays = daysBetweenDates(d.dueDate || todayIso, todayIso);
        if (overdueDays <= 0) return null;
        const interest = Math.round(d.amountInRupees * (safeRate / 100) * (overdueDays / 365));
        return {
          due: d,
          overdueDays,
          principal: d.amountInRupees,
          interest,
          totalRecoverable: d.amountInRupees + interest,
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .sort((a, b) => b.overdueDays - a.overdueDays || b.totalRecoverable - a.totalRecoverable);

    const totalPrincipal = rows.reduce((s, r) => s + r.principal, 0);
    const totalInterest = rows.reduce((s, r) => s + r.interest, 0);
    return {
      rows,
      totalPrincipal,
      totalInterest,
      totalRecoverable: totalPrincipal + totalInterest,
    };
  }, [unpaidReceivables, todayIso, annualRate]);

  const exportCsv = () => {
    let csv = 'ID,Party Name,Phone,Type,Amount (INR),Due Date,Status,Ref\n';
    dues.forEach(d => {
      const safeName = (d.customerName || '').replace(/"/g, '""');
      const safeAmt = Number(d.amountInRupees) || 0;
      csv += `"${d.id}","${safeName}","${d.customerPhone || ''}","${d.transactionType}",${safeAmt},"${d.dueDate || ''}","${d.status}","${d.transactionRef || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ugharani_ledger_report_${todayIso}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportTallyXml = () => {
    if (!isPro) {
      onOpenProModal?.();
      return;
    }

    const companyName = escapeXml(merchantName || 'Ugharani Business');
    const ledgerNodes = customers
      .map(c => {
        const parentGroup = c.partyType === 'SUPPLIER' ? 'Sundry Creditors' : 'Sundry Debtors';
        const bal = portfolio.customerBalances.get(c.id) || 0;
        const opening = bal.toFixed(2);
        return `          <TALLYMESSAGE xmlns:UDF="TallyUDF">
            <LEDGER NAME="${escapeXml(c.name)}" ACTION="Create">
              <NAME>${escapeXml(c.name)}</NAME>
              <PARENT>${parentGroup}</PARENT>
              <OPENINGBALANCE>${opening}</OPENINGBALANCE>
              <LEDGERPHONE>${escapeXml(c.whatsappNumber || '')}</LEDGERPHONE>
              <DESCRIPTION>${escapeXml(c.notes || '')}</DESCRIPTION>
            </LEDGER>
          </TALLYMESSAGE>`;
      })
      .join('\n');

    const voucherNodes = dues
      .map(d => {
        const vchDate = toTallyDate(d.dueDate || d.createdAt || todayIso);
        const vchType = d.transactionType === 'GIVE' ? 'Sales' : 'Purchase';
        const amt = (Number(d.amountInRupees) || 0).toFixed(2);
        const party = escapeXml(d.customerName || 'Party');
        const narration = escapeXml(`${d.description || 'Khata entry'} | Ref: ${d.transactionRef} | Status: ${d.status}`);
        return `          <TALLYMESSAGE xmlns:UDF="TallyUDF">
            <VOUCHER VCHTYPE="${vchType}" ACTION="Create">
              <DATE>${vchDate}</DATE>
              <VOUCHERTYPENAME>${vchType}</VOUCHERTYPENAME>
              <VOUCHERNUMBER>${escapeXml(d.transactionRef || d.id)}</VOUCHERNUMBER>
              <PARTYLEDGERNAME>${party}</PARTYLEDGERNAME>
              <NARRATION>${narration}</NARRATION>
              <ALLLEDGERENTRIES.LIST>
                <LEDGERNAME>${party}</LEDGERNAME>
                <ISDEEMEDPOSITIVE>${d.transactionType === 'GIVE' ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
                <AMOUNT>${d.transactionType === 'GIVE' ? `-${amt}` : amt}</AMOUNT>
              </ALLLEDGERENTRIES.LIST>
              <ALLLEDGERENTRIES.LIST>
                <LEDGERNAME>${vchType === 'Sales' ? 'Sales Account' : 'Purchase Account'}</LEDGERNAME>
                <ISDEEMEDPOSITIVE>${d.transactionType === 'GIVE' ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE>
                <AMOUNT>${d.transactionType === 'GIVE' ? amt : `-${amt}`}</AMOUNT>
              </ALLLEDGERENTRIES.LIST>
            </VOUCHER>
          </TALLYMESSAGE>`;
      })
      .join('\n');

    const paymentNodes = payments
      .map(p => {
        const vchDate = toTallyDate(p.date || p.createdAt || todayIso);
        const amt = (Number(p.amountRupees) || 0).toFixed(2);
        const party = escapeXml(p.customerName || 'Party');
        const isPaymentOut = p.type === 'PAYMENT';
        const vchType = isPaymentOut ? 'Payment' : 'Receipt';
        return `          <TALLYMESSAGE xmlns:UDF="TallyUDF">
            <VOUCHER VCHTYPE="${vchType}" ACTION="Create">
              <DATE>${vchDate}</DATE>
              <VOUCHERTYPENAME>${vchType}</VOUCHERTYPENAME>
              <VOUCHERNUMBER>${escapeXml(p.voucherNumber || p.bankReferenceNumber || p.id)}</VOUCHERNUMBER>
              <PARTYLEDGERNAME>${party}</PARTYLEDGERNAME>
              <NARRATION>${escapeXml(`${p.notes || (isPaymentOut ? 'Payment made' : 'Payment received')} | Mode: ${p.paymentMethod || 'UPI'} | Ref: ${p.bankReferenceNumber || ''}`)}</NARRATION>
              <ALLLEDGERENTRIES.LIST>
                <LEDGERNAME>${party}</LEDGERNAME>
                <ISDEEMEDPOSITIVE>${isPaymentOut ? 'Yes' : 'No'}</ISDEEMEDPOSITIVE>
                <AMOUNT>${isPaymentOut ? `-${amt}` : amt}</AMOUNT>
              </ALLLEDGERENTRIES.LIST>
              <ALLLEDGERENTRIES.LIST>
                <LEDGERNAME>Cash / Bank</LEDGERNAME>
                <ISDEEMEDPOSITIVE>${isPaymentOut ? 'No' : 'Yes'}</ISDEEMEDPOSITIVE>
                <AMOUNT>${isPaymentOut ? amt : `-${amt}`}</AMOUNT>
              </ALLLEDGERENTRIES.LIST>
            </VOUCHER>
          </TALLYMESSAGE>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>All Masters</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${companyName}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
${ledgerNodes}
${voucherNodes}
${paymentNodes}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ugharani_tally_export_${todayIso}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintAudit = () => {
    if (!isPro) {
      onOpenProModal?.();
      return;
    }
    window.print();
  };

  const sendInterestWhatsApp = (row: {
    due: DueEntity;
    overdueDays: number;
    principal: number;
    interest: number;
    totalRecoverable: number;
  }) => {
    const cleanPhone = (row.due.customerPhone || '').replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const partyName = formatPartyName(row.due.customerName, language);
    const biz = merchantName || 'Ugharani Khata';
    const msg =
      language === 'gu'
        ? `નમસ્તે ${partyName},\n${biz} તરફથી બાકી હિસાબ અને વ્યાજ વિગત:\n• મૂળ રકમ: ₹${row.principal.toLocaleString('en-IN')}\n• મુદત વીતેલ દિવસ: ${row.overdueDays} દિવસ\n• વ્યાજ (${annualRate}% વાર્ષિક): ₹${row.interest.toLocaleString('en-IN')}\n• કુલ ચૂકવવાપાત્ર: ₹${row.totalRecoverable.toLocaleString('en-IN')}\nકૃપા કરીને ઝડપથી ચુકવણી કરશો.`
        : language === 'hi'
        ? `नमस्ते ${partyName},\n${biz} की ओर से बकाया व ब्याज विवरण:\n• मूल राशि: ₹${row.principal.toLocaleString('en-IN')}\n• विलंब दिन: ${row.overdueDays} दिन\n• ब्याज (${annualRate}% वार्षिक): ₹${row.interest.toLocaleString('en-IN')}\n• कुल देय राशि: ₹${row.totalRecoverable.toLocaleString('en-IN')}\nकृपया शीघ्र भुगतान करें।`
        : `Hello ${partyName},\nPending balance & late-fee notice from ${biz}:\n• Principal: ₹${row.principal.toLocaleString('en-IN')}\n• Overdue: ${row.overdueDays} day(s)\n• Interest (${annualRate}% p.a.): ₹${row.interest.toLocaleString('en-IN')}\n• Total Recoverable: ₹${row.totalRecoverable.toLocaleString('en-IN')}\nPlease arrange payment at the earliest.`;
    if (waPhone) {
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Print-only Audit Statement Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-3 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900">
              {merchantName || loc(language, 'ઉઘરાણી ખાતાબુક ઓડિટ', 'उघराणी खाताबुक ऑडिट', 'Ugharani Audit Statement')}
            </h1>
            {merchantPhone && (
              <p className="text-xs text-slate-600 font-mono mt-0.5">{merchantPhone}</p>
            )}
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-bold text-slate-900">
              {loc(language, 'નાણાકીય ઓડિટ અહેવાલ', 'वित्तीय ऑडिट रिपोर्ट', 'Financial Audit Report')}
            </p>
            <p>{todayIso}</p>
          </div>
        </div>
      </div>

      {/* Header & Export Toolbar */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs print:shadow-none print:border-slate-300">
        <div className="min-w-0">
          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
            {loc(language, 'નાણાકીય અહેવાલ અને ખાતાવહી ઓડિટ', 'वित्तीय रिपोर्ट एवं बहीखाता ऑडिट', 'Financial Billing & Ledger Report')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {loc(
              language,
              'કુલ વસૂલાત દર, Excel / CSV, એજિંગ એનાલિસિસ, વ્યાજ કેલ્ક્યુલેટર અને Tally XML',
              'कुल वसूली दर, Excel / CSV, एजिंग विश्लेषण, ब्याज कैलकुलेटर और Tally XML',
              'Collection audit, CSV export, Pro aging analysis, interest calculator & Tally XML'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={exportCsv}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white font-bold text-xs shadow-xs whitespace-nowrap transition-colors shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>{loc(language, 'CSV ડાઉનલોડ', 'CSV डाउनलोड', 'Export CSV')}</span>
          </button>

          <button
            type="button"
            onClick={exportTallyXml}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-md font-bold text-xs shadow-xs whitespace-nowrap transition-colors shrink-0 ${
              isPro
                ? 'bg-[#1155CC] hover:bg-blue-700 text-white'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {isPro ? <FileCode2 className="w-4 h-4 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
            <span>Tally XML</span>
          </button>

          <button
            type="button"
            onClick={handlePrintAudit}
            className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-md font-bold text-xs shadow-xs whitespace-nowrap transition-colors shrink-0 ${
              isPro
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {isPro ? <Printer className="w-4 h-4 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
            <span>{loc(language, 'પ્રિન્ટ PDF', 'प्रिंट PDF', 'Audit PDF')}</span>
          </button>
        </div>
      </div>

      {/* 3-Column Metrics Grid (FREE) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ વસૂલાત', 'कुल वसूली', 'Total Received')}
            </span>
            <div className="w-8 h-8 rounded-md bg-emerald-50 text-[#15803D] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums tracking-tight">
            <CountUp value={totalCollected} prefix="₹" />
          </div>
          <span className="text-[11px] text-[#15803D] font-semibold mt-1 block tabular-nums">
            {payments.length} {loc(language, 'સફળ વ્યવહારો', 'सफल लेन-देन', 'verified settlements')}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ લેવાના', 'कुल लेना है', 'Receivables')}
            </span>
            <div className="w-8 h-8 rounded-md bg-blue-50 text-[#1155CC] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#1155CC] tabular-nums tracking-tight">
            <CountUp value={totalReceivable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
            {unpaidReceivables.length}{' '}
            {loc(language, 'બાકી એન્ટ્રીઓ', 'बकाया प्रविष्टियां', 'unpaid entries')}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              {loc(language, 'કુલ આપવાના', 'कुल देना है', 'Payables')}
            </span>
            <div className="w-8 h-8 rounded-md bg-rose-50 text-[#D92D20] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#D92D20] tabular-nums tracking-tight">
            <CountUp value={totalPayable} prefix="₹" />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
            {dues.filter(d => d.transactionType === 'GET' && d.status !== 'paid').length}{' '}
            {loc(language, 'ચૂકવણીઓ', 'भुगतान', 'payable entries')}
          </span>
        </div>
      </div>

      {/* Business Pro Advanced Analytics Suite */}
      {!isPro ? (
        <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50/40 rounded-lg border border-amber-300 p-4 sm:p-5 shadow-2xs print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500 text-white shrink-0">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    {loc(
                      language,
                      'બિઝનેસ પ્રો એડવાન્સ એનાલિટિક્સ (Pro Suite)',
                      'बिजनेस प्रो एडवांस एनालिटिक्स (Pro Suite)',
                      'Business Pro Advanced Analytics Suite'
                    )}
                  </h4>
                  <p className="text-[11px] text-slate-600">
                    {loc(
                      language,
                      'CSV રિપોર્ટ મફત છે. આ એડવાન્સ ટૂલ્સ માટે પ્રો કોડ વાપરો:',
                      'CSV रिपोर्ट मुफ़्त है। इन एडवांस टूल्स के लिए प्रो कोड अनलॉक करें:',
                      'CSV export is free. Unlock these advanced tools with a Pro code:'
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-semibold text-slate-700">
                <div className="flex items-center gap-1.5 bg-white/90 border border-amber-200/80 rounded-md px-2.5 py-2">
                  <BarChart3 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{loc(language, 'એજિંગ એનાલિસિસ', 'एजिंग विश्लेषण', 'Due Aging')}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/90 border border-amber-200/80 rounded-md px-2.5 py-2">
                  <Percent className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{loc(language, 'વ્યાજ કેલ્ક્યુલેટર', 'ब्याज कैलकुलेटर', 'Interest Calc')}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/90 border border-amber-200/80 rounded-md px-2.5 py-2">
                  <FileCode2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Tally XML</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/90 border border-amber-200/80 rounded-md px-2.5 py-2">
                  <Printer className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{loc(language, 'પ્રિન્ટ PDF', 'ऑडिट PDF', 'Audit PDF')}</span>
                </div>
              </div>
            </div>

            {onOpenProModal && (
              <button
                type="button"
                onClick={onOpenProModal}
                className="min-h-[42px] px-4 rounded-md bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Crown className="w-4 h-4" />
                <span>{loc(language, 'પ્રો કોડથી ખોલો', 'प्रो कोड से अनलॉक करें', 'Unlock with Pro Code')}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {/* A. Due Aging & Risk Analysis */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-3 bg-[#EEF2F6] border-b border-slate-200 flex items-center justify-between gap-2">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1155CC]" />
                <span>
                  {loc(
                    language,
                    'ઉધરાણી એજિંગ અને રિસ્ક એનાલિસિસ',
                    'बकाया एजिंग व रिस्क विश्लेषण',
                    'Due Aging & Risk Analysis'
                  )}
                </span>
              </h4>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                PRO
              </span>
            </div>

            <div className="p-4 space-y-3">
              {agingAnalysis.highRiskAmount > 0 && (
                <div className="flex items-center gap-2 p-2.5 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    {loc(
                      language,
                      `60+ દિવસથી બાકી જોખમી રકમ: ₹${agingAnalysis.highRiskAmount.toLocaleString('en-IN')} (${agingAnalysis.highRiskCount} એન્ટ્રી)`,
                      `60+ दिनों से बकाया जोखिम राशि: ₹${agingAnalysis.highRiskAmount.toLocaleString('en-IN')} (${agingAnalysis.highRiskCount} प्रविष्टि)`,
                      `High risk (60+ days overdue): ₹${agingAnalysis.highRiskAmount.toLocaleString('en-IN')} (${agingAnalysis.highRiskCount} entries)`
                    )}
                  </span>
                </div>
              )}

              <div className="space-y-3">
                {agingAnalysis.buckets.map(b => {
                  const pct =
                    agingAnalysis.totalAgingAmount > 0
                      ? Math.round((b.amount / agingAnalysis.totalAgingAmount) * 100)
                      : 0;
                  return (
                    <div key={b.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">{b.label}</span>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="text-[11px] text-slate-500">
                            {b.count} {loc(language, 'એન્ટ્રી', 'एंट्री', 'items')} · {pct}%
                          </span>
                          <span className={`font-extrabold ${b.text}`}>
                            ₹{b.amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${b.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* B. Simple Interest & Late-Fee Recovery Calculator */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-3 bg-[#EEF2F6] border-b border-slate-200 flex items-center justify-between gap-2">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <Percent className="w-4 h-4 text-[#15803D]" />
                <span>
                  {loc(
                    language,
                    'વ્યાજ અને લેટ-ફી કેલ્ક્યુલેટર',
                    'ब्याज व लेट-फी कैलकुलेटर',
                    'Interest & Late-Fee Calculator'
                  )}
                </span>
              </h4>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                PRO
              </span>
            </div>

            <div className="p-4 space-y-3">
              {/* Rate Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                <span className="text-xs font-semibold text-slate-600">
                  {loc(language, 'વાર્ષિક વ્યાજ દર (%)', 'वार्षिक ब्याज दर (%)', 'Annual Rate (% p.a.)')}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {RATE_PRESETS.map(rate => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setAnnualRate(rate)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                        annualRate === rate
                          ? 'bg-[#1155CC] text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={annualRate}
                    onChange={e => setAnnualRate(Math.max(0, Number(e.target.value) || 0))}
                    aria-label="Custom annual interest rate"
                    className="w-16 px-2 py-1 text-xs font-bold tabular-nums border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                  />
                </div>
              </div>

              <p className="hidden print:block text-xs text-slate-700 font-semibold">
                {loc(language, `વાર્ષિક વ્યાજ દર: ${annualRate}%`, `वार्षिक ब्याज दर: ${annualRate}%`, `Applied Annual Interest Rate: ${annualRate}% p.a.`)}
              </p>

              {/* Interest Totals Strip */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-md bg-slate-50 border border-slate-200 text-center">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    {loc(language, 'મૂળ બાકી', 'मूल बकाया', 'Principal')}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums">
                    ₹{interestReport.totalPrincipal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">
                    {loc(language, 'અર્જિત વ્યાજ', 'कुल ब्याज', 'Interest')}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-amber-700 tabular-nums">
                    +₹{interestReport.totalInterest.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#15803D] block">
                    {loc(language, 'કુલ વસૂલાત', 'कुल देय', 'Total')}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#15803D] tabular-nums">
                    ₹{interestReport.totalRecoverable.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Overdue Rows */}
              {interestReport.rows.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  {loc(
                    language,
                    'કોઈ મુદત વીતેલ ઉધરાણી નથી.',
                    'कोई विलंबित बकाया प्रविष्टि नहीं है।',
                    'No overdue receivable entries found.'
                  )}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto print:max-h-none">
                  {interestReport.rows.slice(0, 20).map(row => (
                    <div
                      key={row.due.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 block truncate">
                          {formatPartyName(row.due.customerName, language)}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          ₹{row.principal.toLocaleString('en-IN')} · {row.overdueDays}{' '}
                          {loc(language, 'દિ. બાકી', 'दिन लेट', 'd overdue')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right tabular-nums">
                          <span className="text-[10px] font-bold text-amber-700 block">
                            +₹{row.interest.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-extrabold text-slate-900">
                            ₹{row.totalRecoverable.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => sendInterestWhatsApp(row)}
                          title={loc(language, 'WhatsApp નોટિસ મોકલો', 'WhatsApp नोटिस भेजें', 'Send WhatsApp Notice')}
                          className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200 transition-colors print:hidden"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Party-wise Breakdown Table (FREE) */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-4 py-3 bg-[#EEF2F6] border-b border-slate-200 flex items-center justify-between">
          <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#1155CC]" />
            <span>{loc(language, 'પાર્ટી મુજબ બાકી હિસાબ', 'पार्टी अनुसार बहीखाता विवरण', 'Party-wise Balance Summary')}</span>
          </h4>
          <span className="text-[11px] font-bold text-slate-500 tabular-nums">{customers.length}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {customers.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              {loc(language, 'કોઈ પાર્ટી નોંધાયેલ નથી', 'कोई पार्टी दर्ज नहीं है', 'No parties recorded yet')}
            </p>
          ) : (
            customers.map(c => {
              const net = portfolio.customerBalances.get(c.id) || 0;

              return (
                <div
                  key={c.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 block text-sm truncate">
                      {formatPartyName(c.name, language)}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px] tabular-nums">
                      {c.whatsappNumber}
                      {c.partyType === 'SUPPLIER' ? ` · ${loc(language, 'વેપારી', 'सप्लायर', 'Supplier')}` : ''}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      {net > 0
                        ? loc(language, 'લેવાના', 'लेना है', "You'll Get")
                        : net < 0
                        ? loc(language, 'આપવાના', 'देना है', "You'll Give")
                        : loc(language, 'ચુકતે', 'चुकता', 'Settled')}
                    </span>
                    <span
                      className={`font-extrabold text-sm sm:text-base tabular-nums ${
                        net > 0 ? 'text-[#15803D]' : net < 0 ? 'text-[#D92D20]' : 'text-slate-500'
                      }`}
                    >
                      {net !== 0 ? (
                        <CountUp value={Math.abs(net)} prefix="₹" />
                      ) : (
                        '₹0'
                      )}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
