import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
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
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="w-full max-w-3xl bg-slate-900 border border-rose-900 rounded-lg shadow-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-rose-600"></div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20">
                <ShieldAlert className="text-rose-500" size={32} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white uppercase tracking-tight">System Fault Detected</h1>
                <p className="text-slate-400">SovereignGuard encountered an unexpected rendering exception.</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded p-4 mb-6">
              <h2 className="text-rose-400 font-mono text-sm mb-2 uppercase tracking-widest">Error Message</h2>
              <p className="text-slate-200 font-mono text-sm break-words">
                {this.state.error && this.state.error.toString()}
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded p-4 overflow-x-auto">
              <h2 className="text-slate-500 font-mono text-sm mb-2 uppercase tracking-widest">Stack Trace</h2>
              <pre className="text-slate-400 font-mono text-xs whitespace-pre-wrap break-words">
                {this.state.errorInfo ? this.state.errorInfo.componentStack : (this.state.error?.stack || 'No stack trace available')}
              </pre>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-medium rounded transition-colors"
              >
                Reload Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
