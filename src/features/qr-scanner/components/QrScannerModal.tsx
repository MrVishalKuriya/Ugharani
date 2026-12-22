import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BrowserMultiFormatReader } from '@zxing/library';
import { X, Camera, Image, RefreshCw, AlertCircle, Zap, ShieldCheck } from 'lucide-react';
import { validateAndParseUpiString, extractRawUpiUri, launchUpiPaymentApp } from '../../../shared/utils/npciUpiValidator';
import { UpiValidationResult } from '../../../shared/types';
import { loc } from '../../../shared/utils/localeStrings';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (result: UpiValidationResult) => void;
  language: 'gu' | 'hi' | 'en';
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  language,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const rafRef = useRef<number | null>(null);
  const isProcessingRef = useRef(false);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [detectedStatus, setDetectedStatus] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (readerRef.current) {
      try {
        readerRef.current.reset();
      } catch {
        // Ignore teardown errors
      }
      readerRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      try {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      } catch {
        // Ignore track stop errors
      }
      videoRef.current.srcObject = null;
    }
  };

  const handleDecodedText = (text: string, autoOpenApp = true) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    try {
      navigator.vibrate?.(80);
    } catch {
      // Ignore if vibrate unsupported
    }
    stopCamera();

    const validation = validateAndParseUpiString(text);
    // Directly open the user's preferred UPI payment app (system chooser / default app)
    // while keeping original NPCI parameters intact (e.g. `sign`, `mode`, `orgid`).
    if (autoOpenApp && validation.isValid) {
      const upiUri = extractRawUpiUri(validation.rawQrString);
      if (upiUri) {
        setDetectedStatus(
          loc(
            language,
            'QR મળ્યું! પેમેન્ટ એપ ખુલી રહી છે...',
            'QR मिला! पेमेंट ऐप खुल रहा है...',
            'QR detected! Opening payment app...'
          )
        );
        launchUpiPaymentApp(upiUri);
        // Short delay before closing/switching modal so mobile browsers never cancel the upi:// launch
        setTimeout(() => {
          setDetectedStatus(null);
          onScanSuccess(validation);
        }, 250);
        return;
      }
    }
    onScanSuccess(validation);
  };

  const startCamera = async () => {
    stopCamera();
    isProcessingRef.current = false;
    setErrorMessage(null);
    setHasPermission(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setHasPermission(false);
      setErrorMessage(
        loc(
          language,
          'આ બ્રાઉઝરમાં કૅમેરા સપોર્ટ ઉપલબ્ધ નથી (HTTPS જરૂરી). નીચેથી સ્ક્રીનશોટ અપલોડ કરો.',
          'इस ब्राउज़र में कैमरा सपोर्ट उपलब्ध नहीं है (HTTPS आवश्यक)। नीचे से स्क्रीनशॉट अपलोड करें।',
          'Camera is unavailable in this browser (HTTPS required). Please upload a screenshot below.'
        )
      );
      return;
    }

    try {
      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setHasPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        // 1. Fast path: Native hardware-accelerated BarcodeDetector (instant on Android Chrome, like Google Pay)
        const BarcodeDetectorCtor = (window as any).BarcodeDetector;
        if (typeof BarcodeDetectorCtor === 'function') {
          try {
            const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
            const scanLoop = async () => {
              if (isProcessingRef.current || !videoRef.current || videoRef.current.readyState < 2) {
                if (!isProcessingRef.current) {
                  rafRef.current = requestAnimationFrame(scanLoop);
                }
                return;
              }
              try {
                const barcodes = await detector.detect(videoRef.current);
                if (barcodes && barcodes.length > 0 && barcodes[0].rawValue && !isProcessingRef.current) {
                  handleDecodedText(barcodes[0].rawValue);
                  return;
                }
              } catch {
                // Ignore transient frame detection errors
              }
              if (!isProcessingRef.current) {
                rafRef.current = requestAnimationFrame(scanLoop);
              }
            };
            rafRef.current = requestAnimationFrame(scanLoop);
          } catch {
            // Fall through to ZXing continuous decode
          }
        }

        // 2. Universal fallback: ZXing continuous decoder (iOS Safari, Firefox, Desktop)
        reader.decodeFromVideoElementContinuously(videoRef.current, (result: any) => {
          if (result && !isProcessingRef.current) {
            handleDecodedText(result.getText());
          }
        });
      }
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setHasPermission(false);
      setErrorMessage(
        err?.name === 'NotAllowedError'
          ? loc(
              language,
              'કૅમેરા મંજૂરી નકારાઈ છે. કૃપા કરીને બ્રાઉઝરમાં પરવાનગી આપો.',
              'कैमरा अनुमति अस्वीकृत है। कृपया ब्राउज़र में अनुमति दें।',
              'Camera permission denied. Please allow camera in browser.'
            )
          : loc(
              language,
              'કૅમેરા ઉપકરણ મળ્યું નથી અથવા ઉપયોગમાં છે. નીચેથી સ્ક્રીનશોટ અપલોડ કરો.',
              'कैमरा डिवाइस नहीं मिला या उपयोग में है। नीचे से स्क्रीनशॉट अपलोड करें।',
              'Unable to access camera device. Please upload a screenshot below.'
            )
      );
    }
  };

  useEffect(() => {
    if (!isOpen) {
      isProcessingRef.current = false;
      stopCamera();
      return;
    }

    isProcessingRef.current = false;
    startCamera();

    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, facingMode]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    try {
      isProcessingRef.current = false;
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(imageUrl);
      if (result) {
        handleDecodedText(result.getText());
      } else {
        throw new Error('No QR found');
      }
    } catch {
      isProcessingRef.current = false;
      setHasPermission(false);
      setErrorMessage(
        loc(
          language,
          'આ ફોટામાં સ્પષ્ટ QR કોડ મળી શક્યો નથી. કૃપા કરીને બીજો સ્ક્રીનશોટ પસંદ કરો.',
          'इस फोटो में स्पष्ट QR कोड नहीं मिला। कृपया दूसरा स्क्रीनशॉट चुनें।',
          'Could not detect a clear QR code in this image. Please upload a clear payment screenshot.'
        )
      );
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };

  const toggleCameraFacing = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[80] bg-slate-900 flex flex-col"
    >
      <div className="bg-slate-900 w-full h-[100dvh] overflow-hidden flex flex-col relative text-white">
        {/* Top Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-900/90 z-20 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-600/30 text-blue-400 flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">
                {loc(language, 'UPI QR સ્કેનર', 'UPI QR स्कैनर', 'Scan Payment QR')}
              </h3>
              <p className="text-[11px] text-slate-400">
                {loc(
                  language,
                  'ચુકવણી પતાવટ માટે QR કોડ સ્કેન કરો',
                  'भुगतान निपटान के लिए QR कोड स्कैन करें',
                  'Scan customer UPI payment QR'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleCameraFacing}
              className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              title="Flip camera"
              aria-label={loc(language, 'કૅમેરા બદલો', 'कैमरा बदलें', 'Flip camera')}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              aria-label="Close scanner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Scanner Viewport (flex-1 so bottom toolbar always stays visible!) */}
        <div className="relative flex-1 min-h-0 w-full bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />

          {/* Scanner Overlay Box */}
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-5">
            <div className="w-60 h-60 sm:w-64 sm:h-64 border-2 border-emerald-400 rounded-2xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent absolute top-0 animate-[scan_2s_ease-in-out_infinite]" />
            </div>
            <span className="relative px-3 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-white/15 text-[11px] font-semibold text-white/95 tracking-wide">
              {loc(
                language,
                'QR કોડને ફ્રેમની વચ્ચે રાખો — ઓટો-સ્કેન થશે',
                'QR कोड को फ्रेम के बीच रखें — ऑटो-स्कैन होगा',
                'Align QR code inside frame — auto-scans'
              )}
            </span>
          </div>

          {/* Instant Detection Toast (Google Pay style) */}
          {detectedStatus && (
            <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-3 animate-pulse">
                <Zap className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-white">{detectedStatus}</p>
            </div>
          )}

          {/* Fallback / Error state */}
          {hasPermission === false && (
            <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center z-10">
              <AlertCircle className="w-12 h-12 text-rose-500 mb-2" />
              <h4 className="font-bold text-sm text-slate-100">
                {loc(language, 'કૅમેરા ઉપલબ્ધ નથી', 'कैमरा उपलब्ध नहीं है', 'Camera Unavailable')}
              </h4>
              <p className="text-xs text-slate-400 mt-1 mb-4 max-w-xs">{errorMessage}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2"
              >
                <Image className="w-4 h-4" />
                <span>
                  {loc(
                    language,
                    'ગેલેરીમાંથી ફોટો પસંદ કરો',
                    'गैलरी से फोटो चुनें',
                    'Upload Screenshot Image'
                  )}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom Options Bar (always visible on every screen height) */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Image className="w-4 h-4 text-blue-400" />
              <span>
                {loc(
                  language,
                  'સ્ક્રીનશોટ / ગેલેરી',
                  'स्क्रीनशॉट / गैलरी',
                  'Upload Screenshot'
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleDecodedText(
                  'upi://pay?pa=shreeganesh@okhdfcbank&pn=Bhavesh%20Patel&am=5000.00&cu=INR&tn=Ugharani%20Saree%20Payment&tr=UGHR20260401',
                  false
                );
              }}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              title="Test with pre-configured NPCI QR code"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {loc(
                  language,
                  'ટેસ્ટ QR સ્કેન કરો',
                  'टेस्ट QR स्कैन करें',
                  'Test QR Scan'
                )}
              </span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {loc(
                language,
                'સ્કેન થતાં જ તમારી UPI પેમેન્ટ એપ સીધી ખુલશે',
                'स्कैन होते ही आपका UPI पेमेंट ऐप सीधे खुलेगा',
                'Opens your UPI payment app automatically on scan'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
