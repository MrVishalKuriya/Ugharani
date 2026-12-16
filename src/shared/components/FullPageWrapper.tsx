import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FullPageWrapperProps {
  title: string;
  fallbackPath?: string;
  children: React.ReactNode;
}

export const FullPageWrapper: React.FC<FullPageWrapperProps> = ({
  title,
  fallbackPath = '/dues',
  children,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full pb-24 space-y-4">
      <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
        <button
          type="button"
          onClick={handleBack}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0 active:scale-95"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">{title}</h1>
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
};
