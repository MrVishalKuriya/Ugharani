export type KhataNotificationType =
  | 'overdue'
  | 'due_today'
  | 'payment_received'
  | 'entry_added'
  | 'party_added'
  | 'reminder_sent'
  | 'system';

export interface KhataNotificationItem {
  id: string;
  type: KhataNotificationType;
  title: string;
  message: string;
  amount?: number;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  dueId?: string;
  createdAt: string; // ISO string
  read: boolean;
}

const NOTIF_STORAGE_PREFIX = 'ugharani_notifications_v1_';
const NOTIF_SETTINGS_PREFIX = 'ugharani_notif_settings_v1_';

export interface NotificationSettings {
  browserEnabled: boolean;
  soundEnabled: boolean;
  overdueAlerts: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  browserEnabled: true,
  soundEnabled: true,
  overdueAlerts: true,
};

export function loadNotifications(userId: string): KhataNotificationItem[] {
  try {
    const raw = localStorage.getItem(`${NOTIF_STORAGE_PREFIX}${userId || 'default'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotifications(userId: string, items: KhataNotificationItem[]): void {
  try {
    localStorage.setItem(
      `${NOTIF_STORAGE_PREFIX}${userId || 'default'}`,
      JSON.stringify(items.slice(0, 60))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadNotificationSettings(userId: string): NotificationSettings {
  try {
    const raw = localStorage.getItem(`${NOTIF_SETTINGS_PREFIX}${userId || 'default'}`);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveNotificationSettings(
  userId: string,
  settings: NotificationSettings
): void {
  try {
    localStorage.setItem(
      `${NOTIF_SETTINGS_PREFIX}${userId || 'default'}`,
      JSON.stringify(settings)
    );
  } catch {
    // Ignore
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Plays a gentle, crisp Khatabook-style confirmation ping using Web Audio API.
 */
export function playNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, ctx.currentTime); // G5
    osc.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.09); // C6

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Audio playback blocked before interaction — safe to ignore
  }
}

/**
 * Fires a real OS / browser notification if permission is granted.
 */
export function triggerOsNotification(title: string, body: string, tag?: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    const notif = new Notification(title, {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: tag || `ugharani_${Date.now()}`,
      silent: false,
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return true;
  } catch {
    // Some Android WebViews require service worker for Notification constructor — fall back to in-app toast cleanly
    return false;
  }
}

export function formatRelativeTime(iso: string, language: 'gu' | 'hi' | 'en'): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) {
    return language === 'gu' ? 'હમણાં જ' : language === 'hi' ? 'अभी' : 'Just now';
  }
  if (mins < 60) {
    return language === 'gu'
      ? `${mins} મિ. પહેલાં`
      : language === 'hi'
      ? `${mins} मि. पहले`
      : `${mins}m ago`;
  }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return language === 'gu'
      ? `${hrs} ક. પહેલાં`
      : language === 'hi'
      ? `${hrs} घं. पहले`
      : `${hrs}h ago`;
  }
  const days = Math.floor(hrs / 24);
  return language === 'gu'
    ? `${days} દિ. પહેલાં`
    : language === 'hi'
    ? `${days} दि. पहले`
    : `${days}d ago`;
}

export interface CrossUserKhataEvent {
  eventId: string;
  senderUserId: string;
  senderName: string;
  senderEmail?: string;
  targetPhoneKey?: string;
  type: KhataNotificationType;
  title: string;
  message: string;
  amount?: number;
  customerName?: string;
  createdAt: string;
}

const CROSS_USER_CHANNEL_NAME = 'ugharani_khata_live_events_v1';
const CROSS_USER_STORAGE_KEY = 'ugharani_khata_last_event_v1';

/**
 * Broadcasts a Khata transaction/party event so any other user, tab, or linked device
 * using the app immediately receives a live Khatabook notification.
 */
export function broadcastCrossUserKhataEvent(event: CrossUserKhataEvent): void {
  if (typeof window === 'undefined') return;
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CROSS_USER_CHANNEL_NAME);
      ch.postMessage(event);
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }

  try {
    // Also write to localStorage to trigger `storage` events in other tabs/windows
    localStorage.setItem(CROSS_USER_STORAGE_KEY, JSON.stringify(event));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Subscribes to live notifications triggered by other users/tabs using Ughrani.
 */
export function subscribeCrossUserKhataEvents(
  onEvent: (event: CrossUserKhataEvent) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  const seenEventIds = new Set<string>();
  const dispatchOnce = (evt: CrossUserKhataEvent) => {
    if (!evt || !evt.eventId || seenEventIds.has(evt.eventId)) return;
    seenEventIds.add(evt.eventId);
    onEvent(evt);
  };

  let channel: BroadcastChannel | null = null;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CROSS_USER_CHANNEL_NAME);
      channel.onmessage = (msg) => {
        if (msg?.data) dispatchOnce(msg.data as CrossUserKhataEvent);
      };
    }
  } catch {
    channel = null;
  }

  const handleStorage = (e: StorageEvent) => {
    if (e.key === CROSS_USER_STORAGE_KEY && e.newValue) {
      try {
        dispatchOnce(JSON.parse(e.newValue) as CrossUserKhataEvent);
      } catch {
        // Ignore malformed event
      }
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    try {
      channel?.close();
    } catch {
      // Ignore
    }
  };
}

