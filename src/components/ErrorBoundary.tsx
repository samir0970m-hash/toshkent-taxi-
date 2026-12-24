import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Kutilmagan xatolik yuz berdi.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    let displayMsg = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
      if (parsed.error) displayMsg = `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
    } catch {
      // plain text message
    }
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060b16] p-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0d1628] p-6 shadow-2xl">
          <div className="flex items-center gap-3 text-rose-400">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <h2 className="text-lg font-black">Xatolik yuz berdi</h2>
          </div>
          <p className="mt-3 break-words text-xs text-slate-300">{displayMsg}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
          >
            <RotateCcw className="h-4 w-4" />
            Qayta yuklash
          </button>
        </div>
      </div>
    );
  }
}
