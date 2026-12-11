import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getHealth, type Health } from '../api/health';
import styles from './StatusPage.module.css';

type State =
  { kind: 'checking' } | { kind: 'connected'; health: Health } | { kind: 'disconnected' };

export function StatusPage() {
  const { t } = useTranslation();
  const [state, setState] = useState<State>({ kind: 'checking' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getHealth(controller.signal)
      .then((health) => setState({ kind: 'connected', health }))
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          console.error(err);
          setState({ kind: 'disconnected' });
        }
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ kind: 'checking' });
    setAttempt((n) => n + 1);
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-live="polite">
        <div className={styles.brand}>
          <span className={styles.logo} aria-hidden="true">
            {t('app.name').charAt(0)}
          </span>
          <span className={styles.brandName}>{t('app.name')}</span>
        </div>

        <h1 className={styles.title}>{t('status.title')}</h1>
        <p className={styles.subtitle}>{t('status.subtitle')}</p>

        {state.kind === 'checking' && (
          <span className={`${styles.tag} ${styles.checking}`}>{t('status.checking')}</span>
        )}

        {state.kind === 'connected' && (
          <>
            <span className={`${styles.tag} ${styles.ok}`}>
              <i className={styles.dot} />
              {t('status.connected')}
            </span>
            <dl className={styles.meta}>
              <dt>{t('status.version')}</dt>
              <dd className="num">{state.health.version}</dd>
              <dt>{t('status.commit')}</dt>
              <dd className="num">{state.health.commit}</dd>
            </dl>
          </>
        )}

        {state.kind === 'disconnected' && (
          <>
            <span className={`${styles.tag} ${styles.down}`}>
              <i className={styles.dot} />
              {t('status.disconnected')}
            </span>
            <p className={styles.help}>{t('status.disconnectedHelp')}</p>
            <button type="button" className={styles.button} onClick={retry}>
              {t('status.retry')}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
