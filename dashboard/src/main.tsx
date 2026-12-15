import '@fontsource-variable/readex-pro';
import './styles/tokens.css';
import './index.css';
import './i18n';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { Sentry, setupSentry } from './sentry';

setupSentry();

createRoot(document.getElementById('root')!, {
  // React 19: send render errors to Sentry (a no-op when Sentry is off)
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
