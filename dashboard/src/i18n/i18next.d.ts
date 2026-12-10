import 'i18next';

import type { resources } from './index';

// Typed keys: t('status.connectd') is a compile error.
declare module 'i18next' {
  interface CustomTypeOptions {
    resources: (typeof resources)['ar'];
  }
}
