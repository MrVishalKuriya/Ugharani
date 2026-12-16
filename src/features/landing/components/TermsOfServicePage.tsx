import React from 'react';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import { PublicPageLayout } from './PublicPageLayout';

export const TermsOfServicePage: React.FC<{ language: AppLanguage }> = ({ language }) => (
  <PublicPageLayout
    title={loc(language, 'નિયમો અને શરતો (Terms of Service)', 'नियम और शर्तें (Terms of Service)', 'Terms of Service')}
    language={language}
  >
    <p>Last updated: {new Date().getFullYear()}</p>
    <p>
      By accessing or using Ugharani, you agree to be bound by these Terms of Service.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">1. Use of Service</h2>
    <p>
      Ugharani provides digital ledger, cashbook, invoicing, and payment reminder tools for lawful business bookkeeping. You are solely responsible for the accuracy of the entries, invoices, and tax details you record.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">2. UPI &amp; Payments</h2>
    <p>
      Ugharani generates standard NPCI UPI payment links and QR codes for convenience. We do not process, hold, or settle funds directly; all payments occur directly between your bank/UPI app and your customer.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">3. Limitation of Liability</h2>
    <p>
      The service is provided "as is" without warranties of any kind. Always maintain regular backups of your business records.
    </p>
  </PublicPageLayout>
);
