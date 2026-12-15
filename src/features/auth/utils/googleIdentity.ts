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
        google.accounts.id.prompt((notification: any) => {
          if (notification.isNotDisplayed()) {
            console.log('Google One-Tap is not displayed:', notification.getNotDisplayedReason());
          } else if (notification.isSkippedMoment()) {
            console.log('Google One-Tap skipped:', notification.getSkippedReason());
          }
        });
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
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (tokenResponse: any) => {
          if (tokenResponse?.error) {
            return reject(new Error(tokenResponse.error_description || tokenResponse.error));
          }

          if (tokenResponse?.access_token) {
            try {
              // Fetch Google user profile directly from official Google endpoint
              const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
              });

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

      client.requestAccessToken({ prompt: 'select_account' });
      return;
    }

    // Option B: Direct Google OAuth 2.0 endpoint redirect
    const origin = window.location.origin;
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      GOOGLE_CLIENT_ID
    )}&redirect_uri=${encodeURIComponent(
      origin
    )}&response_type=token&scope=openid%20email%20profile&prompt=select_account`;

    window.location.href = authUrl;
  });
}
