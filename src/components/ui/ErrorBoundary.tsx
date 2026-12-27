import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitleFa?: string;
  fallbackTitleEn?: string;
  langMode?: 'bi' | 'fa' | 'en';
  resetKey?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg = error instanceof Error ? error.message : String(error ?? 'Unknown error');
    return { hasError: true, errorMessage: msg };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught UI/render exception:', error, info.componentStack);
  }

  private isChunkError(): boolean {
    return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module|Unable to preload CSS|Failed to fetch|Load failed|\b504\b/i.test(
      this.state.errorMessage
    );
  }

  private handleReset = () => {
    if (this.isChunkError() && typeof window !== 'undefined') {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isEn = this.props.langMode === 'en';
    const chunkErr = this.isChunkError();
    const title = chunkErr
      ? isEn
        ? 'Updated module version detected'
        : 'نسخه جدید ماژول بارگذاری شده است'
      : isEn
      ? this.props.fallbackTitleEn || 'View encountered a rendering error'
      : this.props.fallbackTitleFa || 'در نمایش این بخش خطای غیرمنتظره رخ داد';

    return (
      <div className="bg-white dark:bg-[#122333] border border-[#007AFF]/40 dark:border-[#007AFF]/30 rounded-2xl p-6 text-center space-y-4 my-4 shadow-sm">
        <AlertTriangle className="w-8 h-8 text-[#007AFF] mx-auto" />
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-[#173B59] dark:text-white">{title}</h2>
          <p className="text-xs text-[#647783] dark:text-slate-400 max-w-lg mx-auto">
            {chunkErr
              ? isEn
                ? 'Please reload the page to load the latest faculty modules cleanly.'
                : 'برای دریافت نسخه تازه ماژول دانشکده‌ها، دکمه زیر را بزنید تا صفحه بازخوانی شود.'
              : this.state.errorMessage || 'Unexpected rendering error'}
          </p>
        </div>
        <button
 type="button"
 onClick={this.handleReset}
 className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white inline-flex items-center gap-1.5 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5 text-[#007AFF]" />
          <span>
            {chunkErr
              ? isEn
                ? 'Reload Page'
                : 'بازخوانی صفحه'
              : isEn
              ? 'Retry View'
              : 'تلاش مجدد'}
          </span>
        </button>
      </div>
    );
  }
}
