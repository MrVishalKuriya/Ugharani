import React, { useState, useRef } from 'react';
import { UserAccount } from '../../../shared/types';
import { SyncState, syncService, BackupRecord } from '../../../shared/lib/syncService';
import { db } from '../../../shared/lib/db/indexedDb';
import { 
  Building2, 
  Globe, 
  ShieldCheck, 
  UserCheck, 
  QrCode, 
  Save, 
  Check, 
  Smartphone, 
  LogOut,
  Download,
  Trash2,
  Lock,
  KeyRound,
  Database,
  Upload,
  Crown,
  RefreshCw,
  Cloud,
  Sparkles,
  FileCheck,
  Phone,
  Pencil,
  CreditCard,
  LayoutGrid,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { MagneticButton } from '../../../shared/components/MagneticButton';

interface SettingsScreenProps {
  currentUser: UserAccount;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onOpenAccountSwitcher: () => void;
  onOpenBusinessCard?: () => void;
  onOpenTools?: () => void;
  onOpenProModal?: () => void;
  onTriggerSync?: () => void;
  isSyncing?: boolean;
  syncState?: SyncState;
  isCloudSyncEnabled?: boolean;
  onToggleCloudSync?: (val?: boolean) => void;
  onUpdateMerchantProfile: (updated: Partial<UserAccount>) => void;
  onSignOut?: () => void;
  securityPin?: string | null;
  onUpdateSecurityPin?: (pin: string | null) => void;
  onLockApp?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  currentUser,
  language,
  onLanguageChange,
  onOpenAccountSwitcher,
  onOpenBusinessCard,
  onOpenTools,
  onOpenProModal,
  onTriggerSync,
  isSyncing = false,
  syncState,
  isCloudSyncEnabled = false,
  onToggleCloudSync,
  onUpdateMerchantProfile,
  onSignOut,
  securityPin,
  onUpdateSecurityPin,
}) => {
  const [displayName, setDisplayName] = useState(currentUser.displayName || '');
  const [phoneNumber, setPhoneNumber] = useState(
    (currentUser.phoneNumber || '').replace(/\D/g, '').slice(-10)
  );
  const [businessName, setBusinessName] = useState(currentUser.businessName || '');
  const [vpa, setVpa] = useState(currentUser.upiVpa || currentUser.upiId || '');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [quickPhoneInput, setQuickPhoneInput] = useState(
    (currentUser.phoneNumber || '').replace(/\D/g, '').slice(-10)
  );
  const [quickPhoneError, setQuickPhoneError] = useState<string | null>(null);
  const [phoneSavedBanner, setPhoneSavedBanner] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [isPinFormOpen, setIsPinFormOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinNotice, setPinNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneFieldRef = useRef<HTMLInputElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);

  // Custom Invoice Branding (PRO)
  const [brandLogoUrl, setBrandLogoUrl] = useState(currentUser.brandLogoUrl || '');
  const [brandPrimaryColor, setBrandPrimaryColor] = useState(currentUser.brandPrimaryColor || '#1155CC');
  const [invoicePrefix, setInvoicePrefix] = useState(currentUser.invoicePrefix || 'INV');
  const [invoiceFooterNote, setInvoiceFooterNote] = useState(currentUser.invoiceFooterNote || '');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(currentUser.photoUrl || '');
  const [brandingSaved, setBrandingSaved] = useState(false);
  const profilePhotoInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const cleanDigits = (currentUser.phoneNumber || '').replace(/\D/g, '').slice(-10);
    setDisplayName(currentUser.displayName || '');
    setPhoneNumber(cleanDigits);
    setQuickPhoneInput(cleanDigits);
    setBusinessName(currentUser.businessName || '');
    setVpa(currentUser.upiVpa || currentUser.upiId || '');
    setBrandLogoUrl(currentUser.brandLogoUrl || '');
    setBrandPrimaryColor(currentUser.brandPrimaryColor || '#1155CC');
    setInvoicePrefix(currentUser.invoicePrefix || 'INV');
    setInvoiceFooterNote(currentUser.invoiceFooterNote || '');
    setProfilePhotoUrl(currentUser.photoUrl || '');
  }, [currentUser]);

  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        // Resize cleanly to a 256x256 square JPEG so Supabase profile sync stays fast & tiny
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setProfilePhotoUrl(compressed);
        onUpdateMerchantProfile({ photoUrl: compressed });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 400 * 1024) {
      alert(loc(language, 'લોગો ફાઇલ 400KB થી નાની રાખો.', 'लोगो फाइल 400KB से छोटी रखें।', 'Please choose a logo image under 400KB.'));
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result;
      if (typeof result === 'string') {
        setBrandLogoUrl(result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrefix = (invoicePrefix.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || 'INV').slice(0, 12);
    setInvoicePrefix(cleanPrefix);
    onUpdateMerchantProfile({
      brandLogoUrl: brandLogoUrl.trim() || undefined,
      brandPrimaryColor: brandPrimaryColor || '#1155CC',
      invoicePrefix: cleanPrefix,
      invoiceFooterNote: invoiceFooterNote.trim() || undefined,
    });
    setBrandingSaved(true);
    setTimeout(() => setBrandingSaved(false), 2500);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = pinInput.replace(/\D/g, '');
    if (digits.length !== 4) {
      setPinNotice({
        tone: 'error',
        text: loc(
          language,
          'કૃપા કરીને બરાબર ૪ અંકનો PIN દાખલ કરો.',
          'कृपया ठीक ४ अंकों का PIN दर्ज करें।',
          'Please enter exactly 4 digits.'
        ),
      });
      return;
    }
    onUpdateSecurityPin?.(digits);
    setPinInput('');
    setIsPinFormOpen(false);
    setPinNotice({
      tone: 'success',
      text: loc(
        language,
        '૪-અંકનો સિક્યોરિટી PIN સફળતાપૂર્વક સેટ થયો!',
        '४-अंकीय सुरक्षा PIN सफलतापूर्वक सेट हुआ!',
        '4-digit security PIN saved successfully!'
      ),
    });
    setTimeout(() => setPinNotice(null), 3500);
  };

  // PRO Cloud Backup History & 1-Click Snapshot
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);

  const loadBackupHistory = async () => {
    if (!currentUser?.id) return;
    setIsLoadingBackups(true);
    try {
      const list = await syncService.listBackups(currentUser.id);
      setBackups(list);
    } finally {
      setIsLoadingBackups(false);
    }
  };

  React.useEffect(() => {
    loadBackupHistory();
  }, [currentUser.id]);

  const handleCreateSnapshot = async () => {
    if (!currentUser?.id || isCreatingSnapshot) return;
    setIsCreatingSnapshot(true);
    try {
      const jsonStr = db.exportFullDatabaseJson();
      const sizeBytes = new Blob([jsonStr]).size;
      const recordCounts = {
        customers: db.getCustomers(currentUser.id).length,
        dues: db.getDues(currentUser.id).length,
        invoices: db.getInvoices(currentUser.id).length,
        payments: db.getPayments(currentUser.id).length,
        cashbook: db.getCashbookEntries(currentUser.id).length,
      };
      const res = await syncService.createBackupSnapshot(currentUser.id, 'MANUAL', sizeBytes, recordCounts);
      if (res.success && res.backup) {
        setBackups(prev => [res.backup!, ...prev]);
        setBackupMessage({
          tone: 'success',
          text: loc(
            language,
            'સ્નેપશોટ સફળતાપૂર્વક Supabase માં સેવ થઈ ગયો!',
            'स्नैपशॉट सफलतापूर्वक Supabase में सेव हो गया!',
            'Snapshot saved to Supabase backup history!'
          ),
        });
      } else {
        setBackupMessage({
          tone: 'error',
          text: res.error || 'Snapshot failed.',
        });
      }
      setTimeout(() => setBackupMessage(null), 4000);
    } finally {
      setIsCreatingSnapshot(false);
    }
  };

  const handleDeleteBackup = async (id: string) => {
    if (!currentUser?.id) return;
    const res = await syncService.deleteBackup(id, currentUser.id);
    if (res.success) {
      setBackups(prev => prev.filter(b => b.id !== id));
    }
  };

  const handleExportBackup = () => {
    try {
      const jsonStr = db.exportFullDatabaseJson();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `ugharani_ledger_backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupMessage({
        tone: 'success',
        text: loc(
          language,
          'બેકઅપ ફાઈલ સફળતાપૂર્વક ડાઉનલોડ થઈ ગઈ!',
          'बैकअप फाइल सफलतापूर्वक डाउनलोड हो गई!',
          'Backup JSON downloaded successfully!'
        ),
      });
      setTimeout(() => setBackupMessage(null), 4000);
    } catch (err: any) {
      setBackupMessage({
        tone: 'error',
        text: `Export error: ${err?.message || 'Unable to export backup'}`,
      });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = db.importFullDatabaseJson(content);
        if (res.success) {
          setBackupMessage({ tone: 'success', text: res.message });
          if (onTriggerSync) onTriggerSync();
          setTimeout(() => setBackupMessage(null), 4000);
        } else {
          setBackupMessage({ tone: 'error', text: res.message });
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    const cleanDigits = phoneNumber.replace(/\D/g, '');
    if (cleanDigits.length > 0 && cleanDigits.length !== 10) {
      setPhoneError(
        loc(
          language,
          'કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો.',
          'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
          'Please enter a valid 10-digit mobile number.'
        )
      );
      return;
    }

    const formattedPhone =
      cleanDigits.length === 10
        ? `+91 ${cleanDigits.slice(0, 5)} ${cleanDigits.slice(5)}`
        : '';

    onUpdateMerchantProfile({
      displayName: displayName.trim() || currentUser.displayName,
      phoneNumber: formattedPhone || undefined,
      businessName: businessName.trim() || currentUser.businessName,
      upiId: vpa.trim() || currentUser.upiId,
      upiVpa: vpa.trim() || currentUser.upiVpa || currentUser.upiId,
      photoUrl: profilePhotoUrl || currentUser.photoUrl,
    });
    if (formattedPhone) {
      setPhoneSavedBanner(formattedPhone);
      setTimeout(() => setPhoneSavedBanner(null), 4000);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSaveQuickPhone = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickPhoneError(null);
    const digits = quickPhoneInput.replace(/\D/g, '');
    if (digits.length !== 10) {
      setQuickPhoneError(
        loc(
          language,
          'કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો.',
          'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
          'Please enter a valid 10-digit mobile number.'
        )
      );
      return;
    }

    const formatted = `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    onUpdateMerchantProfile({ phoneNumber: formatted });
    setPhoneNumber(digits);
    setIsEditingPhone(false);
    setPhoneSavedBanner(formatted);
    setTimeout(() => setPhoneSavedBanner(null), 4000);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto animate-fadeIn">
      {/* Google Account Profile Card */}
      <SpotlightCard variant="blue" className="p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={currentUser.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=1a73e8&color=fff`}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={e => {
                const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=1a73e8&color=fff`;
                if (e.currentTarget.src !== fallbackUrl) {
                  e.currentTarget.src = fallbackUrl;
                }
              }}
              alt={currentUser.displayName}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-blue-500/30 object-cover shadow-sm shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-tight truncate">
                  {currentUser.displayName}
                </h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  currentUser.isPro 
                    ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {currentUser.isPro ? 'PRO ACCOUNT' : 'Google Account'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                {currentUser.businessName || currentUser.email}
              </p>
              <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">
                {currentUser.email}
              </p>
            </div>
          </div>

          <MagneticButton
            onClick={onOpenAccountSwitcher}
            className="self-end sm:self-auto px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 active:scale-95 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1155CC]" />
            <span>{loc(language, 'ખાતું બદલો', 'खाता बदलें', 'Switch')}</span>
          </MagneticButton>
        </div>

        {/* Dedicated Khatabook Registered Mobile Number Add / Edit Bar */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          {phoneSavedBanner && (
            <div className="mb-3 px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {loc(
                  language,
                  `મોબાઇલ નંબર અપડેટ થયો: ${phoneSavedBanner}`,
                  `मोबाइल नंबर अपडेट हुआ: ${phoneSavedBanner}`,
                  `Phone number saved: ${phoneSavedBanner}`
                )}
              </span>
            </div>
          )}

          {!isEditingPhone ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-md p-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-md bg-blue-50 border border-blue-200 text-[#1155CC] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    {loc(language, 'લૉગિન મોબાઇલ નંબર', 'लॉगिन मोबाइल नंबर', 'Login Mobile Number')}
                  </span>
                  {currentUser.phoneNumber ? (
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-base font-extrabold text-slate-900 tabular-nums">
                        {currentUser.phoneNumber}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        · {loc(language, 'સક્રિય', 'सक्रिय', 'Active')}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs font-semibold text-amber-700 mt-0.5">
                      {loc(
                        language,
                        'હજુ સુધી મોબાઇલ નંબર ઉમેરેલ નથી',
                        'अभी तक मोबाइल नंबर नहीं जोड़ा गया है',
                        'No mobile number added yet'
                      )}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuickPhoneInput((currentUser.phoneNumber || '').replace(/\D/g, '').slice(-10));
                  setQuickPhoneError(null);
                  setIsEditingPhone(true);
                }}
                className={`min-h-[40px] px-4 py-2 rounded-md text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                  currentUser.phoneNumber
                    ? 'bg-white border border-blue-300 hover:bg-blue-50 text-[#1155CC]'
                    : 'bg-[#1155CC] hover:bg-blue-700 text-white shadow-xs'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>
                  {currentUser.phoneNumber
                    ? loc(language, 'નંબર બદલો (Edit)', 'नंबर बदलें (Edit)', 'Edit Phone Number')
                    : loc(language, '+ મોબાઇલ નંબર ઉમેરો', '+ मोबाइल नंबर जोड़ें', '+ Add Phone Number')}
                </span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSaveQuickPhone}
              className="bg-blue-50/60 border border-blue-200 rounded-md p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-[#1155CC]" />
                  <span>
                    {currentUser.phoneNumber
                      ? loc(language, 'મોબાઇલ નંબર સુધારો', 'मोबाइल नंबर संपादित करें', 'Edit Mobile Number')
                      : loc(language, 'નવો મોબાઇલ નંબર ઉમેરો', 'नया मोबाइल नंबर जोड़ें', 'Add Mobile Number')}
                  </span>
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {quickPhoneInput.length}/10
                </span>
              </div>

              {quickPhoneError && (
                <div className="p-2 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {quickPhoneError}
                </div>
              )}

              <div className="flex items-stretch">
                <div className="px-3 bg-white border border-r-0 border-slate-300 rounded-l-md flex items-center gap-1 text-sm font-bold text-slate-700 shrink-0 tabular-nums">
                  <span>🇮🇳</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoFocus
                  maxLength={10}
                  value={quickPhoneInput}
                  onChange={e => {
                    setQuickPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setQuickPhoneError(null);
                  }}
                  placeholder="98765 43210"
                  className="flex-1 min-w-0 px-3.5 py-2.5 bg-white border border-slate-300 rounded-r-md text-base font-extrabold tracking-wider text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingPhone(false);
                    setQuickPhoneError(null);
                  }}
                  className="min-h-[42px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                >
                  {loc(language, 'રદ કરો (Cancel)', 'रद्द करें (Cancel)', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>{loc(language, 'નંબર સાચવો (Save)', 'नंबर सेव करें (Save)', 'Save Number')}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </SpotlightCard>

      {/* Khatabook Digital Business Card Launcher */}
      {onOpenBusinessCard && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-blue-50 border border-blue-200 text-[#1155CC] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-slate-900 text-sm">
                {loc(language, 'ડિજિટલ બિઝનેસ / વિઝિટિંગ કાર્ડ', 'डिजिटल बिज़नेस / विज़िटिंग कार्ड', 'Digital Business Visiting Card')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {loc(language, 'તમારી દુકાનનું નામ, ફોન અને UPI ID WhatsApp પર શેર કરો', 'अपनी दुकान का नाम, फोन और UPI ID WhatsApp पर शेयर करें', 'Preview & share your shop card with Phone & UPI ID')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBusinessCard}
            className="min-h-[40px] px-4 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-extrabold whitespace-nowrap transition-colors shrink-0"
          >
            {loc(language, 'કાર્ડ જુઓ / શેર કરો', 'कार्ड देखें / शेयर करें', 'Open Card')}
          </button>
        </div>
      )}

      {/* Business Tools Suite Shortcut (Stock · Staff · Bulk Reminders · Recycle Bin) */}
      {onOpenTools && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-md bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-slate-900 text-sm">
                {loc(
                  language,
                  'બિઝનેસ ટૂલ્સ (સ્ટોક · સ્ટાફ · રિમાઇન્ડર · બિન)',
                  'बिजनेस टूल्स (स्टॉक · स्टाफ · रिमाइंडर · बिन)',
                  'Business Tools (Stock · Staff · Reminders · Bin)'
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {loc(
                  language,
                  'સ્ટોક ઇન્વેન્ટરી, સ્ટાફ પગાર-હાજરી, બલ્ક ઉઘરાણી અને ડિલીટ રિકવરી',
                  'स्टॉक इन्वेंटरी, स्टाफ वेतन-हाजिरी, बल्क रिमाइंडर और डेटा रिकवरी',
                  'Inventory, staff payroll, morning reminder queue & recycle bin'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenTools}
            className="min-h-[40px] px-4 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold whitespace-nowrap transition-colors shrink-0"
          >
            {loc(language, 'ટૂલ્સ ખોલો', 'टूल्स खोलें', 'Open Tools')}
          </button>
        </div>
      )}

      {/* Business Pro Card */}
      <SpotlightCard
        variant={currentUser.isPro ? 'default' : 'blue'}
        className={`p-5 shadow-xs transition-all ${
          currentUser.isPro 
            ? 'border-amber-300' 
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl shrink-0 ${currentUser.isPro ? 'bg-amber-500 text-white shadow-md' : 'bg-blue-50 text-blue-600'}`}>
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {loc(language, 'ઉઘરાણી બિઝનેસ પ્રો (Business Pro)', 'उघराणी बिजनेस प्रो (Business Pro)', 'Ugharani Business Pro')}
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  currentUser.isPro 
                    ? 'bg-amber-400 text-amber-950 shadow-xs' 
                    : 'bg-slate-100 text-slate-600 border border-slate-300'
                }`}>
                  {currentUser.isPro ? 'PRO ACTIVE' : 'STARTER'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser.isPro
                  ? loc(
                      language,
                      'પ્રો સક્રિય: ઉધરાણી એજિંગ એનાલિસિસ, વ્યાજ કેલ્ક્યુલેટર, Tally XML, PDF ઓડિટ અને એડ-ફ્રી અનુભવ',
                      'प्रो सक्रिय: बकाया एजिंग विश्लेषण, ब्याज कैलकुलेटर, Tally XML, प्रिंट ऑडिट PDF और विज्ञापन-मुक्त अनुभव',
                      'Pro active: Aging & risk analysis, interest calculator, Tally XML export, audit PDF & ad-free'
                    )
                  : loc(
                      language,
                      'એજિંગ એનાલિસિસ, વ્યાજ કેલ્ક્યુલેટર, Tally XML અને PDF ઓડિટ માટે પ્રો વાપરો.',
                      'एजिंग विश्लेषण, ब्याज कैलकुलेटर, Tally XML और PDF ऑडिट के लिए प्रो अनलॉक करें।',
                      'Unlock aging analysis, interest calculator, Tally XML & PDF audit reports.'
                    )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">

            {onOpenProModal && (
              <MagneticButton
                type="button"
                onClick={onOpenProModal}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${
                  currentUser.isPro
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  {currentUser.isPro 
                    ? loc(language, 'પ્લાન વિગત', 'प्लान विवरण', 'Manage Pro') 
                    : loc(language, 'કોડ સક્રિય કરો', 'कोड रिडीम करें', 'Redeem Code')}
                </span>
              </MagneticButton>
            )}
          </div>
        </div>
      </SpotlightCard>

      {/* Custom Invoice Branding Card (PRO Feature) */}
      <SpotlightCard variant="default" className="p-5 sm:p-6 shadow-xs border-slate-200 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {loc(language, 'કસ્ટમ ઇન્વૉઇસ બ્રાન્ડિંગ', 'कस्टम इनवॉइस ब्रांडिंग', 'Custom Invoice Branding')}
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                  PRO
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {loc(
                  language,
                  'તમારા બિલમાં લોગો, બ્રાન્ડ કલર, ઇન્વૉઇસ પ્રીફિક્સ અને ફૂટર નોટ ઉમેરો.',
                  'अपने बिल में लोगो, ब्रांड कलर, इनवॉइस प्रीफ़िक्स और फुटर नोट जोड़ें।',
                  'Personalize printed invoices with your logo, accent color, prefix, and footer note.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Live Mini Letterhead Preview */}
        <div className="rounded-lg border border-slate-200 overflow-hidden bg-white">
          <div className="h-1.5 w-full" style={{ backgroundColor: brandPrimaryColor }} />
          <div className="p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {brandLogoUrl ? (
                <img
                  src={brandLogoUrl}
                  alt="Brand Logo"
                  className="w-9 h-9 rounded-md object-contain border border-slate-200 bg-white shrink-0"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-md text-white font-black text-sm flex items-center justify-center shrink-0"
                  style={{ backgroundColor: brandPrimaryColor }}
                >
                  {(businessName || currentUser.businessName || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {businessName || currentUser.businessName}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {invoiceFooterNote || loc(language, 'તમારા વ્યવસાય બદલ આભાર!', 'आपके व्यापार के लिए धन्यवाद!', 'Thank you for your business!')}
                </p>
              </div>
            </div>
            <span
              className="text-xs font-black font-mono shrink-0"
              style={{ color: brandPrimaryColor }}
            >
              #{(invoicePrefix || 'INV').toUpperCase()}-2026-1001
            </span>
          </div>
        </div>

        {currentUser.isPro ? (
          <form onSubmit={handleSaveBranding} className="space-y-3.5">
            {/* Logo URL + Upload */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                <span>{loc(language, 'બિઝનેસ લોગો (URL અથવા અપલોડ)', 'बिज़नेस लोगो (URL या अपलोड)', 'Business Logo (URL or Upload)')}</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={brandLogoUrl}
                  onChange={e => setBrandLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoFileInputRef.current?.click()}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{loc(language, 'અપલોડ', 'अपलोड', 'Upload')}</span>
                </button>
                {brandLogoUrl && (
                  <button
                    type="button"
                    onClick={() => setBrandLogoUrl('')}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 shrink-0"
                    title="Remove logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Color & Prefix Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {loc(language, 'બ્રાન્ડ કલર (Accent Color)', 'ब्रांड कलर (Accent Color)', 'Brand Accent Color')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandPrimaryColor}
                    onChange={e => setBrandPrimaryColor(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white shrink-0"
                  />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['#1155CC', '#047857', '#4F46E5', '#B45309', '#BE123C', '#0F172A'].map(hex => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBrandPrimaryColor(hex)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          brandPrimaryColor.toLowerCase() === hex.toLowerCase()
                            ? 'border-slate-900 scale-110'
                            : 'border-white shadow-xs'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {loc(language, 'ઇન્વૉઇસ પ્રીફિક્સ (Prefix)', 'इनवॉइस प्रीफ़िक्स (Prefix)', 'Invoice Number Prefix')}
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={invoicePrefix}
                  onChange={e => setInvoicePrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                  placeholder="INV"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Footer Note */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                {loc(language, 'ઇન્વૉઇસ ફૂટર નોટ / શરતો', 'इनवॉइस फुटर नोट / शर्तें', 'Invoice Footer Note / Terms')}
              </label>
              <textarea
                rows={2}
                value={invoiceFooterNote}
                onChange={e => setInvoiceFooterNote(e.target.value)}
                placeholder={loc(
                  language,
                  'દા.ત. માલ પરત લેવામાં આવશે નહીં • સુરત ન્યાયક્ષેત્ર',
                  'उदा. बिका हुआ माल वापस नहीं होगा • भुगतान 15 दिनों में',
                  'e.g. Goods once sold will not be taken back • Payment due in 15 days'
                )}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {brandingSaved ? (
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  {loc(language, 'બ્રાન્ડિંગ સેવ થઈ ગયું!', 'ब्रांडिंग सेव हो गई!', 'Branding saved & synced!')}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  {loc(language, 'બધા પ્રિન્ટ ઇન્વૉઇસ પર આપમેળે લાગુ થશે', 'सभी प्रिंट इनवॉइस पर लागू होगा', 'Applies automatically to printed invoices')}
                </span>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{loc(language, 'બ્રાન્ડિંગ સાચવો', 'ब्रांडिंग सहेजें', 'Save Branding')}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              {loc(
                language,
                'કસ્ટમ લોગો અને બ્રાન્ડિંગ અનલૉક કરવા Pro સક્રિય કરો.',
                'कस्टम लोगो और ब्रांडिंग अनलॉक करने के लिए Pro सक्रिय करें।',
                'Upgrade to Pro to unlock custom logos, colors, and invoice terms.'
              )}
            </span>
            {onOpenProModal && (
              <button
                type="button"
                onClick={onOpenProModal}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-amber-950 text-xs font-extrabold shrink-0 transition-colors"
              >
                {loc(language, 'PRO અનલૉક કરો', 'PRO अनलॉक करें', 'Unlock Pro')}
              </button>
            )}
          </div>
        )}
      </SpotlightCard>

      {/* Language Preferences Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {loc(language, 'ભાષા પસંદગી (App Language)', 'भाषा प्राथमिकता (App Language)', 'Language Preferences')}
          </h4>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {loc(language, 'તમારી અનુકૂળતા મુજબ એપ્લિકેશનની ભાષા પસંદ કરો', 'अपनी सुविधा अनुसार एप्लिकेशन की भाषा चुनें', 'Select your preferred regional language')}
        </p>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'gu', label: 'ગુજરાતી', sub: 'Gujarati' },
            { id: 'hi', label: 'हिन्दी', sub: 'Hindi' },
            { id: 'en', label: 'English', sub: 'English' },
          ].map(l => (
            <button
              key={l.id}
              onClick={() => onLanguageChange(l.id as AppLanguage)}
              className={`p-3.5 rounded-2xl border text-center transition-all ${
                language === l.id
                  ? 'border-blue-600 bg-blue-50/80 shadow-xs ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white/70'
              }`}
            >
              <span className="font-bold text-slate-900 block text-sm">{l.label}</span>
              <span className="text-[11px] text-slate-500">{l.sub}</span>
            </button>
          ))}
        </div>
      </SpotlightCard>

      {/* Merchant / UPI Profile Card */}
      <SpotlightCard variant="blue" className="p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {loc(language, 'વેપારી પ્રોફાઇલ & UPI ID', 'व्यापारी प्रोफाइल एवं UPI ID', 'Merchant UPI & Business Setup')}
          </h4>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          {phoneError && (
            <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {phoneError}
            </div>
          )}

          {/* Profile Avatar Upload / Update */}
          <div className="flex items-center gap-3.5 pb-2">
            <img
              src={
                profilePhotoUrl ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  displayName || currentUser.displayName
                )}&background=1155cc&color=ffffff`
              }
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              alt={displayName || currentUser.displayName}
              className="w-16 h-16 rounded-full object-cover border-2 border-blue-200 bg-white shrink-0"
            />
            <div className="space-y-1">
              <input
                ref={profilePhotoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfilePhotoUpload}
              />
              <button
                type="button"
                onClick={() => profilePhotoInputRef.current?.click()}
                className="px-3 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1155CC] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {loc(language, 'પ્રોફાઇલ ફોટો બદલો', 'प्रोफ़ाइल फ़ोटो बदलें', 'Change Profile Photo')}
                </span>
              </button>
              <p className="text-[11px] text-slate-400">
                {loc(
                  language,
                  'આ ફોટો અન્ય યુઝર્સને પાર્ટી લિસ્ટ અને નોટિફિકેશનમાં દેખાશે.',
                  'यह फ़ोटो अन्य यूज़र्स को पार्टी लिस्ट और नोटिफिकेशन में दिखेगी।',
                  'Shown to other users in party lists & notifications.'
                )}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'લૉગિન મોબાઇલ નંબર (Mobile Number)', 'लॉगिन मोबाइल नंबर (Mobile Number)', 'Login Mobile Number')}
            </label>
            <div className="flex items-stretch">
              <div className="px-3 bg-slate-100 border border-r-0 border-slate-300 rounded-l-md flex items-center gap-1 text-xs font-bold text-slate-700 shrink-0 tabular-nums">
                +91
              </div>
              <input
                ref={phoneFieldRef}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phoneNumber}
                onChange={e => {
                  setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setPhoneError(null);
                }}
                placeholder="9876543210"
                className="flex-1 min-w-0 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-r-md text-slate-900 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'માલિકનું નામ (Owner Name)', 'मालिक का नाम (Owner Name)', 'Owner Name')}
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="e.g. Mahesh Patel"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'પેઢી / દુકાનનું નામ', 'दुकान / फर्म का नाम', 'Business / Shop Name')}
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="e.g. Shree Ganesh Textiles"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'UPI VPA ID (જેમાં પૈસા જમા થશે)', 'UPI VPA ID (जिसमें राशि जमा होगी)', 'UPI ID / VPA (To Receive Payments)')}
            </label>
            <input
              type="text"
              required
              value={vpa}
              onChange={e => setVpa(e.target.value)}
              placeholder="merchant@okaxis"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-md text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            <span className="text-xs text-slate-400">
              {loc(language, 'આ વિગતો બિલ, QR કોડ અને ખાતાવહીમાં દેખાશે.', 'यह विवरण बिल, QR कोड और खाताबुक में दिखेगा।', 'Used on bills, UPI QR codes & account profile.')}
            </span>
            <MagneticButton
              type="submit"
              className="px-5 py-2.5 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
            >
              {savedSuccess ? <Check size={14} /> : <Save size={14} />}
              <span>{savedSuccess ? loc(language, 'સાચવ્યું!', 'सहेजा गया!', 'Saved!') : loc(language, 'પ્રોફાઇલ સાચવો', 'प्रोफाइल सहेजें', 'Save Profile')}</span>
            </MagneticButton>
          </div>
        </form>
      </SpotlightCard>

      {/* Security PIN Protection Card */}
      <SpotlightCard variant="emerald" className="p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Lock size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'એપ સિક્યોરિટી અને PIN લૉક', 'ऐप सुरक्षा एवं PIN लॉक', 'App PIN Lock & Protection')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમારી ખાતાવહીને ખાનગી રાખવા ૪-અંકનો સુરક્ષા PIN સેટ કરો', 'अपने बहीखाते को सुरक्षित रखने हेतु ४-अंकीय PIN सेट करें', 'Protect your ledger with a 4-digit security PIN')}
            </p>
          </div>
        </div>

        {/* PIN Configuration Form (Inline — zero browser prompts) */}
        <div className="pt-1 space-y-2.5">
          {pinNotice && (
            <div
              className={`p-3 rounded-md text-xs font-bold border ${
                pinNotice.tone === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {pinNotice.text}
            </div>
          )}

          {isPinFormOpen ? (
            <form
              onSubmit={handleSavePin}
              className="p-3.5 rounded-md bg-blue-50/70 border border-blue-200 space-y-3"
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">
                  {securityPin
                    ? loc(language, 'નવો ૪-અંકનો PIN દાખલ કરો', 'नया ४-अंकीय PIN दर्ज करें', 'Enter New 4-Digit PIN')
                    : loc(language, '૪-અંકનો સુરક્ષા PIN સેટ કરો', '४-अंकीय सुरक्षा PIN सेट करें', 'Set 4-Digit Security PIN')}
                </label>
                <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                  {pinInput.length}/4
                </span>
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-center text-xl font-extrabold tracking-[0.6em] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPinFormOpen(false);
                    setPinInput('');
                  }}
                  className="min-h-[40px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
                >
                  {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-md bg-[#1155CC] hover:bg-blue-700 text-white text-xs font-extrabold"
                >
                  {loc(language, 'PIN સાચવો', 'PIN सहेजें', 'Save PIN')}
                </button>
              </div>
            </form>
          ) : securityPin ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-md bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#15803D] shrink-0" />
                <span className="text-xs font-bold text-emerald-900">
                  {loc(language, 'સિક્યોરિટી પિન સુરક્ષા ચાલુ છે', 'सुरक्षा पिन सुरक्षा चालू है', 'App PIN Protection Enabled')}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    setPinNotice(null);
                    setIsPinFormOpen(true);
                  }}
                  className="min-h-[38px] px-3 rounded-md border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold transition-colors"
                >
                  {loc(language, 'PIN બદલો', 'PIN बदलें', 'Change PIN')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSecurityPin?.(null);
                    setPinNotice({
                      tone: 'success',
                      text: loc(language, 'PIN લૉક બંધ કરવામાં આવ્યો.', 'PIN लॉक बंद किया गया।', 'PIN lock disabled.'),
                    });
                    setTimeout(() => setPinNotice(null), 3000);
                  }}
                  className="min-h-[38px] px-3 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-[#D92D20] text-xs font-bold transition-colors"
                >
                  {loc(language, 'PIN બંધ કરો', 'PIN हटाएं', 'Disable PIN')}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-md bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">
                {loc(
                  language,
                  'કોઈપણ વ્યક્તિ તમારી પરવાનગી વગર ખાતાવહી ન જોઈ શકે તે માટે ૪-અંકનો PIN સેટ કરો.',
                  'कोई भी आपकी अनुमति के बिना बहीखाता न देख सके इसके लिए ४-अंकीय PIN सेट करें।',
                  'Protect your ledger from unauthorized access with a 4-digit PIN.'
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPinInput('');
                  setPinNotice(null);
                  setIsPinFormOpen(true);
                }}
                className="min-h-[40px] px-4 rounded-md bg-[#1155CC] hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0 whitespace-nowrap"
              >
                + {loc(language, 'નવો PIN સેટ કરો', 'नया PIN सेट करें', 'Set 4-digit PIN')}
              </button>
            </div>
          )}
        </div>

        {/* Security Compliance Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center pt-1">
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>256-bit AES Local Data</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <Globe size={14} className="text-blue-600" />
            <span>Google Identity Secured</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <QrCode size={14} className="text-indigo-600" />
            <span>NPCI UPI Anti-Tamper</span>
          </div>
        </div>
      </SpotlightCard>

      {/* Data Privacy & Backup Export Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'ડેટા બેકઅપ અને સુરક્ષા (Data Backup & Safety)', 'डेटा बैकअप एवं सुरक्षा (Data Backup & Safety)', 'Data Backup & Privacy')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમારો સંપૂર્ણ ખાતાવહી હિસાબ તમારા કમ્પ્યુટર / મોબાઇલમાં સાચવો', 'अपना संपूर्ण बहीखाता अपने कंप्यूटर / मोबाइल में सुरक्षित करें', 'Export or restore full ledger backup securely')}
            </p>
          </div>
        </div>

        {backupMessage && (
          <div
            className={`p-3 rounded-md text-xs font-bold border ${
              backupMessage.tone === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {backupMessage.text}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {currentUser.isPro && (
            <button
              type="button"
              disabled={isCreatingSnapshot}
              onClick={handleCreateSnapshot}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1155CC] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-xs"
            >
              <RefreshCw size={14} className={isCreatingSnapshot ? 'animate-spin' : ''} />
              <span>
                {isCreatingSnapshot
                  ? loc(language, 'સ્નેપશોટ લેવાઈ રહ્યો છે...', 'स्नैपशॉट लिया जा रहा है...', 'Saving Snapshot...')
                  : loc(language, '1-ક્લિક સ્નેપશોટ લો', '1-क्लिक स्नैपशॉट लें', 'Take 1-Click Snapshot')}
              </span>
            </button>
          )}

          <MagneticButton
            type="button"
            onClick={handleExportBackup}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs"
          >
            <Download size={14} className="text-blue-600" />
            <span>{loc(language, 'સંપૂર્ણ બેકઅપ ડાઉનલોડ કરો (Export JSON)', 'संपूर्ण बैकअप डाउनलोड करें (Export JSON)', 'Export Backup (JSON)')}</span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-all active:scale-95"
          >
            <Upload size={13} />
            <span>{loc(language, 'રિસ્ટોર કરો', 'रिस्टोर करें', 'Restore Backup')}</span>
          </button>
        </div>

        {/* Cloud Backup History Table */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Cloud size={14} className="text-[#1155CC]" />
              <span>{loc(language, 'બેકઅપ હિસ્ટ્રી (Cloud Snapshots)', 'बैकअप हिस्ट्री (Cloud Snapshots)', 'Backup History')}</span>
            </h5>
            <button
              type="button"
              onClick={loadBackupHistory}
              className="text-[11px] font-semibold text-[#1155CC] hover:underline inline-flex items-center gap-1"
            >
              <RefreshCw size={11} className={isLoadingBackups ? 'animate-spin' : ''} />
              <span>{loc(language, 'રિફ્રેશ', 'रिफ्रेश', 'Refresh')}</span>
            </button>
          </div>

          {backups.length === 0 ? (
            <p className="text-xs text-slate-400 bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
              {isLoadingBackups
                ? loc(language, 'હિસ્ટ્રી લોડ થઈ રહી છે...', 'हिस्ट्री लोड हो रही है...', 'Loading backup history...')
                : loc(language, 'હજુ કોઈ ક્લાઉડ સ્નેપશોટ નથી. ઉપરના બટનથી પહેલો સ્નેપશોટ લો.', 'अभी कोई क्लाउड स्नैपशॉट नहीं है। ऊपर के बटन से पहला स्नैपशॉट लें।', 'No cloud snapshots yet. Click Take 1-Click Snapshot above.')}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-3 py-2 font-bold">{loc(language, 'તારીખ', 'तारीख', 'Date')}</th>
                    <th className="px-3 py-2 font-bold">{loc(language, 'પ્રકાર', 'प्रकार', 'Type')}</th>
                    <th className="px-3 py-2 font-bold">{loc(language, 'સાઇઝ', 'साइज़', 'Size')}</th>
                    <th className="px-3 py-2 font-bold">{loc(language, 'રેકોર્ડ્સ', 'रिकॉर्ड्स', 'Records')}</th>
                    <th className="px-3 py-2 font-bold text-right">{loc(language, 'ક્રિયા', 'क्रिया', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {backups.map(b => {
                    const totalRecs = Object.values(b.recordCounts || {}).reduce((s, n) => s + (Number(n) || 0), 0);
                    const kb = (b.sizeBytes / 1024).toFixed(1);
                    const dt = new Date(b.createdAt);
                    const dateLabel = isNaN(dt.getTime())
                      ? b.createdAt
                      : dt.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                    return (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2 font-medium text-slate-800 whitespace-nowrap">{dateLabel}</td>
                        <td className="px-3 py-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                            {b.backupType}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-600 whitespace-nowrap">{kb} KB</td>
                        <td className="px-3 py-2 font-mono text-slate-600 whitespace-nowrap">{totalRecs}</td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteBackup(b.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="Delete snapshot"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Platform Features, Policies & Future Plans Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Globe size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'પ્લેટફોર્મ માહિતી, ફીચર્સ & નીતિઓ', 'प्लेटफॉर्म जानकारी, फीचर्स एवं नीतियां', 'Platform Features, Privacy & Roadmap')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમામ ફીચર્સ, ગોપનીયતા નીતિ અને ભવિષ્યના પ્લાન્સ (Pricing)', 'सभी सुविधाएं, गोपनीयता नीति एवं मूल्य निर्धारण', 'Explore full landing page, terms, privacy policy & upcoming plans')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="/landing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'લેન્ડિંગ પેજ & ફીચર્સ જુઓ', 'लैंडिंग पेज एवं फीचर्स देखें', 'View Landing Page & Features')}</span>
          </a>
          <a
            href="/landing#pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'ભવિષ્યના પ્લાન્સ (Pricing)', 'मूल्य निर्धारण (Pricing)', 'Future Plans (Pricing)')}</span>
          </a>
          <a
            href="/landing#privacy"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'પ્રાઇવસી પોલિસી', 'गोपनीयता नीति', 'Privacy Policy')}</span>
          </a>
        </div>
      </SpotlightCard>

      {/* Google Logout Card */}
      {onSignOut && (
        <SpotlightCard variant="rose" className="p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-rose-200/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <LogOut size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {loc(language, 'Google એકાઉન્ટમાંથી લોગ-આઉટ', 'Google खाते से लॉग-आउट', 'Sign Out from Google')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser.email} • {loc(language, 'હાલના સત્રમાંથી બહાર નીકળો', 'सक्रिय सत्र समाप्त करें', 'Sign out of current active session')}
              </p>
            </div>
          </div>
          <MagneticButton
            type="button"
            onClick={onSignOut}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors active:scale-95 shadow-xs"
          >
            <LogOut size={14} />
            <span>{loc(language, 'Google લોગ-આઉટ કરો', 'Google लॉग-आउट करें', 'Log Out from Google')}</span>
          </MagneticButton>
        </SpotlightCard>
      )}

      {/* Hidden File Input for Restore */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFile}
        className="hidden"
      />

      {/* Security and NPCI compliance footnote */}
      <div className="text-center py-4 text-xs text-slate-400 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Ugharani Digital Ledger • NPCI Unified Payments Interface Compliant</span>
      </div>
    </div>
  );
};
