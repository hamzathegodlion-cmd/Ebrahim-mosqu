import React from 'react';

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
    let message = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FBF9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5EDE8] rounded-xl p-8 shadow-sm">
            <div className="w-12 h-12 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center font-bold text-xl mb-4">
              !
            </div>
            <h1 className="text-xl font-bold text-[#172B24] mb-2">
              Ibrahim Masjid — Application Notice
            </h1>
            <p className="text-sm text-[#6B7C72] leading-relaxed mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
