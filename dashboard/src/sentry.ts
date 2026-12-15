// Error tracking with Sentry (#9.4, NFR-OBS-02).
// Off unless VITE_SENTRY_DSN is set at build time, so `npm run dev` sends nothing by default.
//
// Privacy: staff see patient messages in this dashboard. Sentry gets the error and the
// stack trace, and nothing that could carry patient data: no user info, cookies, query
// params, request/response bodies or console output. No session replay.
import * as Sentry from '@sentry/react';

const OFF = false;

export function setupSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE, // "production" in the image, "development" in npm run dev
    release: import.meta.env.VITE_GIT_SHA, // the same commit as the API's /health
    dataCollection: {
      userInfo: false,
      cookies: OFF,
      urlQueryParams: OFF,
      httpBodies: [],
      stackFrameVariables: OFF,
    },
    // console.* can print API responses that hold patient messages
    beforeBreadcrumb: (crumb) => (crumb.category === 'console' ? null : crumb),
    tracesSampleRate: 0, // errors only for now
  });
}

export { Sentry };
