import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AppProvider } from './contexts/AppContext.tsx';
import './index.css';

// Two-tier Maps Demo Key Quota Handling (registered before Maps API loads)
if (typeof window !== 'undefined') {
  (window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
    window.dispatchEvent(
      new CustomEvent('gmp-quota-exceeded', { detail: { code: 'gm_authFailure' } })
    );
  };

  const origConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const text = args.map((a) => String(a)).join(' ');
    if (
      text.includes('OverQuotaMapError') ||
      text.includes('QuotaExceededError') ||
      text.includes('ApiNotActivatedMapError')
    ) {
      window.dispatchEvent(
        new CustomEvent('gmp-quota-exceeded', { detail: { code: 'OverQuotaMapError' } })
      );
    }
    origConsoleError(...args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <App />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>
);
