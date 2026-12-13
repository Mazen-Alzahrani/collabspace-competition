import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/i18n';
import { logger } from '@/shared/lib/logger';
import { App } from './App';
import { setupSession } from './session';
import './styles/global.css';

setupSession();

// Demo builds answer /api from an in-browser mock; dropped from every other build (vite.config.ts).
if (__MOCK__) {
  const { startDemoApi } = await import('@/mocks/browser');
  await startDemoApi();
}

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container, {
  onCaughtError: (error, info) => {
    logger.error('Caught render error', {
      error: String(error),
      componentStack: info.componentStack,
    });
  },
  onUncaughtError: (error, info) => {
    logger.error('Uncaught render error', {
      error: String(error),
      componentStack: info.componentStack,
    });
  },
  onRecoverableError: (error, info) => {
    logger.warn('Recoverable render error', {
      error: String(error),
      componentStack: info.componentStack,
    });
  },
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
