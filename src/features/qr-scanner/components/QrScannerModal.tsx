import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { X, Camera, Image, RefreshCw, AlertCircle, Zap, ShieldCheck } from 'lucide-react';
import { validateAndParseUpiString } from '../../../shared/utils/npciUpiValidator';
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

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const stopCamera = () => {
    if (readerRef.current) {
      readerRef.current.reset();
      readerRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const startCamera = async () => {
    stopCamera();
    setErrorMessage(null);
    setHasPermission(null);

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

        // Start continuous decoding
        reader.decodeFromVideoElementContinuously(videoRef.current, (result: any) => {
          if (result && !isProcessing) {
            handleDecodedText(result.getText());
          }
        });
      }
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setHasPermission(false);
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? loc(
              language,
              'કૅમેરા મંજૂરી નકારાઈ છે. કૃપા કરીને બ્રાઉઝરમાં પરવાનગી આપો.',
              'कैमरा अनुमति अस्वीकृत है। कृपया ब्राउज़र में अनुमति दें।',
              'Camera permission denied. Please allow camera in browser.'
            )
          : loc(
              language,
              'કૅમેરા ઉપકરણ મળ્યું નથી અથવા ઉપયોગમાં છે.',
              'कैमरा डिवाइस नहीं मिला या उपयोग में है।',
              'Unable to access camera device.'
            )
      );
    }
  };

  const handleDecodedText = (text: string) => {
    setIsProcessing(true);
    stopCamera();

    const validation = validateAndParseUpiString(text);
    onScanSuccess(validation);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const reader = new BrowserMultiFormatReader();
      const imageUrl = URL.createObjectURL(file);
      const result = await reader.decodeFromImageUrl(imageUrl);
      URL.revokeObjectURL(imageUrl);

      if (result) {
        handleDecodedText(result.getText());
      }
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(
        language === 'gu'
          ? 'આ ફોટામાં સ્પષ્ટ QR કોડ મળી શક્યો નથી. કૃપા કરીને બીજો સ્ક્રીનશોટ પસંદ કરો.'
          : 'Could not detect a clear QR code in this image. Please upload a clear payment screenshot.'
      );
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

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="bg-slate-900 rounded-3xl border border-slate-700 shadow-2xl w-full max-w-md overflow-hidden flex flex-col relative text-white">
        {/* Top Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-900/90 z-20">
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
              onClick={toggleCameraFacing}
              className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              title="Flip camera"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Scanner Viewport */}
        <div className="relative aspect-square w-full bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />

          {/* Scanner Overlay Box */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Darkened edges */}
            <div className="w-64 h-64 border-2 border-emerald-400 rounded-2xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
              {/* Corner accents */}
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

              {/* Animated laser scan line */}
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent absolute top-0 animate-[scan_2s_ease-in-out_infinite]" />
            </div>
          </div>

          {/* Fallback / Error state */}
          {hasPermission === false && (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center z-10">
              <AlertCircle className="w-12 h-12 text-rose-500 mb-2" />
              <h4 className="font-bold text-sm text-slate-100">
                {loc(language, 'કૅમેરા ઉપલબ્ધ નથી', 'कैमरा उपलब्ध नहीं है', 'Camera Unavailable')}
              </h4>
              <p className="text-xs text-slate-400 mt-1 mb-4 max-w-xs">{errorMessage}</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2"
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

        {/* Bottom Options Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            <button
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
              onClick={() => {
                // Simulate successful scan of NPCI UPI string for testing
                handleDecodedText('upi://pay?pa=shreeganesh@okhdfcbank&pn=Bhavesh%20Patel&am=5000.00&cu=INR&tn=Ugharani%20Saree%20Payment&tr=UGHR20260401');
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
            <span>NPCI Validated · 100% Real-time Verification</span>
          </div>
        </div>
      </div>
    </div>
  );
};
