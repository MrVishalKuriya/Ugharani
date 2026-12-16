import React from 'react';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import { PublicPageLayout } from './PublicPageLayout';

export const PrivacyPolicyPage: React.FC<{ language: AppLanguage }> = ({ language }) => (
  <PublicPageLayout
    title={loc(language, 'પ્રાઇવસી પોલિસી (Privacy Policy)', 'गोपनीयता नीति (Privacy Policy)', 'Privacy Policy')}
    language={language}
  >
    <p>Last updated: {new Date().getFullYear()}</p>
    <p>
      Ugharani ("we", "our", or "us") respects your privacy and is committed to protecting the personal and business ledger data you store using our application.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">1. Information We Collect</h2>
    <p>
      When you sign in with Google, we receive your basic profile information (name, email, and profile picture) to identify your account and enable optional cloud backup. Your ledger entries, customers, and cashbook records are stored locally in your browser and synced only if you enable Cloud Sync.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">2. Google AdSense &amp; Cookies</h2>
    <p>
      We use Google AdSense to display advertisements on public pages. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. You may opt out of personalized advertising by visiting Google Ads Settings.
    </p>
    <h2 className="text-lg font-bold text-slate-900 pt-2">3. Data Security &amp; Contact</h2>
    <p>
      We do not sell or rent your personal or customer data to third parties. For privacy inquiries, contact us at support@ugharani.in.
    </p>
  </PublicPageLayout>
);
