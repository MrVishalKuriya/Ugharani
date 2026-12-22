/**
 * Google Identity Services (GSI) & Direct OAuth 2.0 Integration
 */

export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '373676309899-e1knk8r21tkmmc6rvmfrvnploc9k723q.apps.googleusercontent.com';

export interface GoogleJwtPayload {
  iss?: string;
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
  phoneNumber?: string;
}

export const GOOGLE_PHONE_SCOPE = ''; // Only email and profile scopes requested for free unverified Google Sign-In

/**
 * Formats an Indian or international phone number cleanly.
 */
export function formatGooglePhoneNumber(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    const d10 = digits.slice(2);
    return `+91 ${d10.slice(0, 5)} ${d10.slice(5)}`;
  }
  return trimmed;
}

/**
 * Fetches the user's phone number from Google People API using an OAuth access token.
 * Requires the `https://www.googleapis.com/auth/user.phonenumbers.read` scope.
 * Returns undefined silently if unavailable or not permitted.
 */
export async function fetchGooglePhoneNumber(accessToken: string): Promise<string | undefined> {
  if (!accessToken) return undefined;
  try {
    const res = await fetch(
      'https://people.googleapis.com/v1/people/me?personFields=phoneNumbers',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    if (!res.ok) {
      console.warn(`Google People API phoneNumbers fetch returned HTTP ${res.status}`);
      return undefined;
    }
    const data = await res.json();
    const list: Array<{ value?: string; canonicalForm?: string; metadata?: { primary?: boolean } }> =
      Array.isArray(data?.phoneNumbers) ? data.phoneNumbers : [];
    if (list.length === 0) return undefined;
    const primary = list.find(p => p?.metadata?.primary && (p.value || p.canonicalForm)) || list[0];
    return formatGooglePhoneNumber(primary?.value || primary?.canonicalForm);
  } catch (err) {
    console.warn('Google People API phoneNumbers fetch error:', err);
    return undefined;
  }
}

/**
 * Parses Google ID Token JWT without external dependencies
 */
export function parseGoogleJwt(token: string): GoogleJwtPayload | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Failed to parse Google JWT:', e);
    return null;
  }
}

/**
 * Initializes Google Identity Services One-Tap prompt and optional rendered button
 */
export function initGoogleIdentityServices(options: {
  onSuccess: (payload: GoogleJwtPayload, idToken: string) => void;
  onError?: (err: any) => void;
  buttonElementId?: string;
  autoPrompt?: boolean;
}) {
  if (typeof window === 'undefined') return () => {};

  let checkTimer: any = null;
  let attempts = 0;

  const tryInit = () => {
    attempts++;
    const google = (window as any).google;

    if (!google?.accounts?.id) {
      if (attempts < 20) {
        checkTimer = setTimeout(tryInit, 200);
      } else {
        console.warn('Google Identity Services script not available after timeout');
      }
      return;
    }

    try {
      const canUseFedCmPrompt = (() => {
        try {
          if (window.self !== window.top) return false;
          const policy = (document as any).permissionsPolicy || (document as any).featurePolicy;
          if (policy?.allowsFeature && !policy.allowsFeature('identity-credentials-get')) {
            return false;
          }
          return true;
        } catch {
          return false;
        }
      })();

      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: any) => {
          if (response?.credential) {
            const parsed = parseGoogleJwt(response.credential);
            if (parsed && parsed.email) {
              options.onSuccess(parsed, response.credential);
            } else {
              options.onError?.(new Error('Invalid Google credential payload'));
            }
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: canUseFedCmPrompt,
        use_fedcm_for_button: false,
      });

      // Render official Google 1-Click button if container element provided
      if (options.buttonElementId) {
        const btnContainer = document.getElementById(options.buttonElementId);
        if (btnContainer) {
          btnContainer.innerHTML = '';
          google.accounts.id.renderButton(btnContainer, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: '100%',
          });
        }
      }

      // Display Google One-Tap floating prompt only when top-level & FedCM policy allows it
      if (options.autoPrompt !== false && canUseFedCmPrompt) {
        google.accounts.id.prompt(() => {});
      }
    } catch (err) {
      console.error('Google accounts.id.initialize error:', err);
      options.onError?.(err);
    }
  };

  tryInit();

  return () => {
    if (checkTimer) clearTimeout(checkTimer);
    try {
      const google = (window as any).google;
      if (google?.accounts?.id?.cancel) {
        google.accounts.id.cancel();
      }
    } catch {
      // Ignore cleanup error
    }
  };
}

/**
 * Direct Google OAuth 2.0 Token Client (Popup flow directly with Google)
 * Works without needing third-party Supabase backend redirect.
 */
export async function requestGoogleOAuthDirect(): Promise<{
  payload: GoogleJwtPayload;
  accessToken: string;
}> {
  return new Promise((resolve, reject) => {
    const google = (window as any).google;

    // Option A: Use Google Identity Services oauth2 token client
    if (google?.accounts?.oauth2?.initTokenClient) {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: `https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email ${GOOGLE_PHONE_SCOPE}`,
        include_granted_scopes: true,
        error_callback: (err: any) => {
          const msg =
            err?.type === 'popup_closed'
              ? 'Google લોગિન વિન્ડો બંધ થઈ ગઈ. કૃપા કરીને ફરી પ્રયાસ કરો.'
              : err?.message || 'Google સાઇન-ઇન રદ થયું અથવા નિષ્ફળ ગયું.';
          reject(new Error(msg));
        },
        callback: async (tokenResponse: any) => {
          if (tokenResponse?.error) {
            return reject(new Error(tokenResponse.error_description || tokenResponse.error));
          }

          if (tokenResponse?.access_token) {
            try {
              // Fetch Google user profile & linked phone number in parallel
              const [userInfoRes, googlePhone] = await Promise.all([
                fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                }),
                fetchGooglePhoneNumber(tokenResponse.access_token),
              ]);

              if (!userInfoRes.ok) {
                throw new Error('Failed to fetch Google profile information');
              }

              const userInfo = await userInfoRes.json();
              const payload: GoogleJwtPayload = {
                sub: userInfo.sub,
                email: userInfo.email,
                name: userInfo.name,
                picture: userInfo.picture,
                given_name: userInfo.given_name,
                family_name: userInfo.family_name,
                email_verified: userInfo.email_verified,
                phoneNumber: googlePhone || formatGooglePhoneNumber(userInfo.phone_number),
              };

              return resolve({
                payload,
                accessToken: tokenResponse.access_token,
              });
            } catch (fetchErr) {
              return reject(fetchErr);
            }
          } else {
            return reject(new Error('No access token returned from Google'));
          }
        },
      });

      // Explicitly prompt account selection & consent so Google asks for phone number permission
      client.requestAccessToken({ prompt: 'select_account consent' });
      return;
    }

    // Option B: Direct Google OAuth 2.0 endpoint redirect with explicit consent for phone scope
    const origin = window.location.origin;
    const scopeParam = encodeURIComponent(`openid email profile ${GOOGLE_PHONE_SCOPE}`);
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      GOOGLE_CLIENT_ID
    )}&redirect_uri=${encodeURIComponent(
      origin
    )}&response_type=token&scope=${scopeParam}&include_granted_scopes=true&prompt=select_account%20consent`;

    window.location.href = authUrl;
  });
}
