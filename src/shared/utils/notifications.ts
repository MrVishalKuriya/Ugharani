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
  senderPhotoUrl?: string;
  senderBusinessName?: string;
  senderPhone?: string;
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
  overdueAlerts: false, // Only notify on collection date (no past-day alerts)
};

/**
 * Returns local calendar date in YYYY-MM-DD format (avoids UTC midnight shift in IST).
 */
export function getLocalTodayDateStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadNotifications(userId: string): KhataNotificationItem[] {
  try {
    const raw = localStorage.getItem(`${NOTIF_STORAGE_PREFIX}${userId || 'default'}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item: KhataNotificationItem) => item && item.type !== 'overdue')
      : [];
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
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw), overdueAlerts: false };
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

// Persistent shared AudioContext so Android Chrome unlocks audio cleanly after first tap
let sharedAudioCtx: AudioContext | null = null;
let audioUnlockInstalled = false;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function installAudioUnlockListener(): void {
  if (typeof window === 'undefined' || audioUnlockInstalled) return;
  audioUnlockInstalled = true;

  const unlock = () => {
    try {
      const ctx = getOrCreateAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

/**
 * Plays a loud, clear, multi-note Khatabook/UPI-style notification bell chime
 * optimized for Android phone speakers using Web Audio API + dynamics compressor.
 */
export function playNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;

    const triggerNotes = () => {
      const now = ctx.currentTime;

      // DynamicsCompressor maximizes mobile speaker audibility without harsh clipping
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, now);
      compressor.knee.setValueAtTime(8, now);
      compressor.ratio.setValueAtTime(6, now);
      compressor.attack.setValueAtTime(0.002, now);
      compressor.release.setValueAtTime(0.12, now);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.95, now);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Crisp mobile-speaker sweet-spot bell chime (G5 -> B5 -> D6 -> G6 double ring)
      const notes = [
        { freq: 783.99, start: 0.0, duration: 0.18, gain: 0.65 },   // G5
        { freq: 987.77, start: 0.11, duration: 0.18, gain: 0.7 },   // B5
        { freq: 1174.66, start: 0.22, duration: 0.22, gain: 0.75 }, // D6
        { freq: 1567.98, start: 0.34, duration: 0.55, gain: 0.8 },  // G6 resonant ring
      ];

      notes.forEach((n) => {
        const oscMain = ctx.createOscillator();
        const oscHarmonic = ctx.createOscillator();
        const noteGain = ctx.createGain();

        // Triangle primary + Sine octave harmonic projects strongly on phone speakers
        oscMain.type = 'triangle';
        oscMain.frequency.setValueAtTime(n.freq, now + n.start);

        oscHarmonic.type = 'sine';
        oscHarmonic.frequency.setValueAtTime(n.freq * 2, now + n.start);

        const harmonicGain = ctx.createGain();
        harmonicGain.gain.setValueAtTime(0.38, now + n.start);

        noteGain.gain.setValueAtTime(0.0001, now + n.start);
        noteGain.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.012);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

        oscMain.connect(noteGain);
        oscHarmonic.connect(harmonicGain);
        harmonicGain.connect(noteGain);
        noteGain.connect(compressor);

        oscMain.start(now + n.start);
        oscHarmonic.start(now + n.start);
        oscMain.stop(now + n.start + n.duration + 0.03);
        oscHarmonic.stop(now + n.start + n.duration + 0.03);
      });
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(triggerNotes).catch(() => {});
    } else {
      triggerNotes();
    }

    // Tactile vibration on Android devices
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([110, 50, 140]);
      }
    } catch {
      // Ignore vibration errors
    }
  } catch {
    // Audio playback blocked before interaction — safe to ignore
  }
}

const seenCrossUserEventIds = new Set<string>();
const recentNotificationFingerprints = new Map<string, number>();

function trimSet(set: Set<string>, maxSize = 250): void {
  if (set.size <= maxSize) return;
  const excess = set.size - maxSize;
  let count = 0;
  for (const val of set) {
    set.delete(val);
    count++;
    if (count >= excess) break;
  }
}

export function markEventIdSeen(eventId: string): void {
  if (!eventId) return;
  seenCrossUserEventIds.add(eventId);
  trimSet(seenCrossUserEventIds);
}

/**
 * Returns false if the exact eventId or same content fingerprint fired recently.
 */
export function shouldAllowNotification(
  fingerprint: string,
  eventId?: string,
  windowMs = 4500
): boolean {
  if (eventId && seenCrossUserEventIds.has(eventId)) {
    return false;
  }

  const now = Date.now();
  // Prune stale fingerprints
  for (const [key, ts] of recentNotificationFingerprints.entries()) {
    if (now - ts > 15000) {
      recentNotificationFingerprints.delete(key);
    }
  }

  const normFp = fingerprint.trim().toLowerCase();
  if (normFp) {
    const lastTs = recentNotificationFingerprints.get(normFp);
    if (lastTs && now - lastTs < windowMs) {
      return false;
    }
    recentNotificationFingerprints.set(normFp, now);
  }

  if (eventId) {
    markEventIdSeen(eventId);
  }
  return true;
}

export function markCollectionDueNotifiedToday(
  userId: string,
  dueId: string,
  todayIso: string
): void {
  if (!userId || !dueId) return;
  const key = `ugharani_collection_notified_${userId}_${todayIso}`;
  try {
    const raw = localStorage.getItem(key);
    const seenIds: string[] = raw ? JSON.parse(raw) : [];
    if (!seenIds.includes(dueId)) {
      localStorage.setItem(key, JSON.stringify([...seenIds, dueId]));
    }
  } catch {
    // Ignore storage quota errors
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
    const options: NotificationOptions & { renotify?: boolean } = {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: tag || `ugharani_${title.slice(0, 24)}`,
      renotify: false,
      silent: false,
    };
    const notif = new Notification(title, options);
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
  // Mark as already seen in this tab so same-tab listeners never echo it back
  markEventIdSeen(event.eventId);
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

  const dispatchOnce = (evt: CrossUserKhataEvent) => {
    if (!evt || !evt.eventId || seenCrossUserEventIds.has(evt.eventId)) return;
    markEventIdSeen(evt.eventId);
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
