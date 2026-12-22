import { supabase, isSupabaseConfigured } from './supabaseClient';
import { UserAccount } from '../types';

export interface RemoteUserNotification {
  id: string;
  recipient_phone: string;
  sender_user_id: string;
  sender_name: string;
  sender_business_name?: string | null;
  sender_photo_url?: string | null;
  sender_phone?: string | null;
  entry_type: 'GIVE' | 'GET' | 'PAYMENT';
  amount: number;
  description?: string | null;
  is_read: boolean;
  created_at: string;
}

/**
 * Extracts normalized last 10 digits of a phone number for cross-user matching.
 */
export function normalizePhoneLast10(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return '';
  return digits.slice(-10);
}

/**
 * Sends a real-time notification row to Supabase so another Ugharani user
 * whose account is linked to `recipientPhone` gets notified immediately.
 */
export async function sendUserNotification(params: {
  id: string;
  sender: UserAccount;
  recipientPhone?: string | null;
  entryType: 'GIVE' | 'GET' | 'PAYMENT';
  amount: number;
  description?: string;
}): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const recipientLast10 = normalizePhoneLast10(params.recipientPhone);
  if (!recipientLast10) return false;

  // Don't notify yourself when recording a self entry
  const senderLast10 = normalizePhoneLast10(params.sender.phoneNumber);
  if (senderLast10 && senderLast10 === recipientLast10) return false;

  try {
    const { error } = await supabase.from('user_notifications').insert({
      id: params.id,
      recipient_phone: recipientLast10,
      sender_user_id: params.sender.id,
      sender_name: params.sender.displayName,
      sender_business_name: params.sender.businessName || params.sender.displayName,
      sender_photo_url: params.sender.photoUrl || null,
      sender_phone: params.sender.phoneNumber || null,
      entry_type: params.entryType,
      amount: Math.max(0, Number(params.amount) || 0),
      description: params.description || null,
      is_read: false,
    });
    if (error) {
      console.warn('[UserNotifications] insert notice:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[UserNotifications] insert exception:', err);
    return false;
  }
}

/**
 * Loads recent cross-user notifications addressed to this user's phone number.
 */
export async function fetchUserNotifications(
  myPhone: string | undefined | null
): Promise<RemoteUserNotification[]> {
  if (!isSupabaseConfigured) return [];
  const last10 = normalizePhoneLast10(myPhone);
  if (!last10) return [];

  try {
    const { data, error } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('recipient_phone', last10)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return data as RemoteUserNotification[];
  } catch {
    return [];
  }
}

/**
 * Marks all cross-user notifications for this phone number as read.
 */
export async function markAllRemoteNotificationsRead(
  myPhone: string | undefined | null
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const last10 = normalizePhoneLast10(myPhone);
  if (!last10) return;

  try {
    await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('recipient_phone', last10)
      .eq('is_read', false);
  } catch {
    // Non-blocking
  }
}

export interface MatchedUserProfile {
  phoneLast10: string;
  displayName: string;
  businessName?: string;
  photoUrl?: string;
}

/**
 * Fetches Ugharani profiles from Supabase that match any of the given phone numbers
 * (by normalized last 10 digits) so Customer cards can show the other user's real
 * Gmail profile photo and business name.
 */
export async function fetchProfilesByPhones(
  phones: Array<string | undefined | null>
): Promise<Map<string, MatchedUserProfile>> {
  const result = new Map<string, MatchedUserProfile>();
  if (!isSupabaseConfigured) return result;

  const uniqueKeys = new Set<string>();
  for (const p of phones) {
    const key = normalizePhoneLast10(p);
    if (key) uniqueKeys.add(key);
  }
  if (uniqueKeys.size === 0) return result;

  const phoneKeys = Array.from(uniqueKeys);

  try {
    // Primary path: secure SECURITY DEFINER RPC (bypasses strict per-user RLS on
    // public.profiles while returning ONLY display_name, business_name & photo_url)
    const { data: rpcData, error: rpcError } = await supabase.rpc('lookup_profiles_by_phones', {
      phone_keys: phoneKeys,
    });

    if (!rpcError && Array.isArray(rpcData)) {
      for (const row of rpcData as any[]) {
        const key = normalizePhoneLast10(row.phone_last10);
        if (key) {
          result.set(key, {
            phoneLast10: key,
            displayName: row.display_name || 'Ugharani User',
            businessName: row.business_name || undefined,
            photoUrl: row.photo_url || undefined,
          });
        }
      }
      return result;
    }

    // Fallback path (only works if profiles RLS is permissive / RPC not yet run)
    const { data, error } = await supabase
      .from('profiles')
      .select('phone_number, display_name, business_name, photo_url')
      .not('phone_number', 'is', null)
      .limit(500);

    if (error || !data) {
      if (error) console.warn('[UserProfiles] lookup notice:', error.message);
      return result;
    }

    for (const row of data as any[]) {
      const key = normalizePhoneLast10(row.phone_number);
      if (key && uniqueKeys.has(key)) {
        result.set(key, {
          phoneLast10: key,
          displayName: row.display_name || 'Ugharani User',
          businessName: row.business_name || undefined,
          photoUrl: row.photo_url || undefined,
        });
      }
    }
  } catch (err) {
    console.warn('[UserProfiles] lookup exception:', err);
  }
  return result;
}

/**
 * Subscribes via Supabase Realtime to new notifications matching this user's phone number.
 */
export function subscribeUserNotifications(
  myPhone: string | undefined | null,
  currentUserId: string,
  onNew: (notif: RemoteUserNotification) => void
): () => void {
  if (!isSupabaseConfigured) return () => {};
  const last10 = normalizePhoneLast10(myPhone);
  if (!last10) return () => {};

  const channel = supabase
    .channel(`user_notif_${last10}_${Date.now()}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'user_notifications',
        filter: `recipient_phone=eq.${last10}`,
      },
      (payload) => {
        const row = payload.new as RemoteUserNotification;
        if (row && row.sender_user_id !== currentUserId) {
          onNew(row);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
