import React from 'react';
import { BellRing, CheckCircle2, AlertTriangle, X, UserPlus, MessageCircle } from 'lucide-react';
import { KhataNotificationItem } from '../utils/notifications';

interface NotificationToastProps {
  toast: KhataNotificationItem | null;
  onDismiss: () => void;
  onClick?: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  toast,
  onDismiss,
  onClick,
}) => {
  if (!toast) return null;

  const isSuccess =
    toast.type === 'payment_received' || toast.type === 'reminder_sent';
  const isDanger = toast.type === 'overdue';

  const Icon = isSuccess
    ? toast.type === 'reminder_sent'
      ? MessageCircle
      : CheckCircle2
    : isDanger
    ? AlertTriangle
    : toast.type === 'party_added'
    ? UserPlus
    : BellRing;

  return (
    <div className="fixed top-[60px] sm:top-[72px] left-3 right-3 sm:left-auto sm:right-5 sm:w-96 z-[80] animate-slideUp">
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          onClick?.();
          onDismiss();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onClick?.();
            onDismiss();
          }
        }}
        className={`bg-white border-l-4 rounded-lg shadow-xl border border-slate-200 p-3 flex items-start gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${
          isSuccess
            ? 'border-l-emerald-600'
            : isDanger
            ? 'border-l-rose-600'
            : 'border-l-[#1155CC]'
        }`}
      >
        {toast.senderPhotoUrl ? (
          <img
            src={toast.senderPhotoUrl}
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            alt={toast.senderBusinessName || toast.title}
            onError={(e) => {
              const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                toast.senderBusinessName || toast.title
              )}&background=1155cc&color=ffffff`;
              if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
            }}
            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 bg-white"
          />
        ) : (
          <div
            className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
              isSuccess
                ? 'bg-emerald-50 text-emerald-600'
                : isDanger
                ? 'bg-rose-50 text-rose-600'
                : 'bg-blue-50 text-[#1155CC]'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h5 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
              {toast.title}
            </h5>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              aria-label="Dismiss notification"
              className="p-0.5 text-slate-400 hover:text-slate-700 rounded-md shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-600 mt-0.5 leading-snug">
            {toast.message}
          </p>
        </div>
      </div>
    </div>
  );
};
