import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Home, ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('⚠️ [Ugharani ErrorBoundary caught an error]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    localStorage.removeItem('ugharani_current_user_id');
    window.location.href = '/dues';
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-lg w-full p-6 sm:p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-inner">
              <AlertOctagon className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                કંઈક અણધાર્યું બન્યું (Application Error)
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                ઉઘરાણી સિસ્ટમે ભૂલ સુરક્ષિત રીતે પકડી લીધી છે. તમારો ડેટા સુરક્ષિત છે. કૃપા કરીને રીલોડ કરો.
              </p>
            </div>

            {this.state.error && (
              <div className="bg-slate-50 rounded-2xl p-3 text-left border border-slate-200">
                <p className="text-[11px] font-mono text-rose-700 font-bold break-all">
                  {this.state.error.name}: {this.state.error.message}
                </p>
                {this.state.errorInfo && (
                  <details className="mt-2 text-[10px] text-slate-500 font-mono">
                    <summary className="cursor-pointer text-slate-700 font-semibold">ટેકનિકલ સ્ટેક ટ્રેસ (Details)</summary>
                    <pre className="mt-1 p-2 bg-slate-900 text-slate-200 rounded-lg overflow-x-auto max-h-32">
                      {this.state.errorInfo.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>એપ્લિકેશન રીલોડ કરો (Reload)</span>
              </button>

              <button
                onClick={this.handleReset}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Home className="w-4 h-4" />
                <span>હોમ સ્ક્રીન પર જાઓ</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Local Data Protected</span>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
