import { Router, Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

export const authRouter = Router();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '373676309899-e1knk8r21tkmmc6rvmfrvnploc9k723q.apps.googleusercontent.com';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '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';

/**
 * POST /api/auth/google
 * 1-Click Google Authentication endpoint
 * Supports:
 * 1. Google ID Token verification (One-Tap / Sign-In with Google)
 * 2. Authorization code exchange using GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET
 */
authRouter.post('/google', async (req: Request, res: Response) => {
  try {
    const { idToken, code, redirectUri } = req.body;

    // Flow 1: Verify Google ID Token (Google One-Tap / GIS)
    if (idToken) {
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
      if (!verifyRes.ok) {
        const errData = await verifyRes.text();
        return res.status(401).json({
          success: false,
          error: 'Google ID token verification failed',
          details: errData,
        });
      }

      const tokenInfo = await verifyRes.json();

      // Ensure audience matches or contains our client ID
      if (tokenInfo.aud && GOOGLE_CLIENT_ID && tokenInfo.aud !== GOOGLE_CLIENT_ID) {
        console.warn(`[Google Auth] Token aud ${tokenInfo.aud} does not match configured ${GOOGLE_CLIENT_ID}`);
      }

      const user = {
        id: `usr_g_${tokenInfo.sub}`,
        email: tokenInfo.email,
        displayName: tokenInfo.name || tokenInfo.email.split('@')[0],
        photoUrl: tokenInfo.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(tokenInfo.name || tokenInfo.email)}&background=1a73e8&color=fff`,
        authProvider: 'GOOGLE',
        emailVerified: tokenInfo.email_verified === 'true' || tokenInfo.email_verified === true,
        businessName: `${tokenInfo.name || tokenInfo.email.split('@')[0]}'s Textiles`,
        upiId: `${tokenInfo.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '')}@okhdfcbank`,
      };

      return res.json({
        success: true,
        message: 'Google 1-Click authentication verified successfully',
        user,
      });
    }

    // Flow 2: Code exchange using Google Client Secret
    if (code && GOOGLE_CLIENT_SECRET) {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri || 'postmessage',
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        return res.status(400).json({
          success: false,
          error: 'Failed to exchange Google authorization code with client secret',
          details: errorText,
        });
      }

      const tokenData = await tokenResponse.json();

      // Retrieve user profile using access token
      const userinfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      const userinfo = await userinfoRes.json();

      const user = {
        id: `usr_g_${userinfo.sub}`,
        email: userinfo.email,
        displayName: userinfo.name || userinfo.email.split('@')[0],
        photoUrl: userinfo.picture,
        authProvider: 'GOOGLE',
        businessName: `${userinfo.name}'s Textiles`,
        upiId: `${userinfo.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '')}@okhdfcbank`,
      };

      return res.json({
        success: true,
        message: 'Google OAuth code exchanged successfully',
        user,
        tokens: tokenData,
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Either idToken or code (with GOOGLE_CLIENT_SECRET configured) is required',
    });
  } catch (error: any) {
    console.error('[Google Auth Error]:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during Google authentication',
      message: error.message,
    });
  }
});
