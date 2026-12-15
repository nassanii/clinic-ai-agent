// Dev only (#9.4): open /debug/sentry-error to check that render errors reach Sentry.
export function SentryTestPage(): never {
  throw new Error('Sentry test error from the dashboard');
}
