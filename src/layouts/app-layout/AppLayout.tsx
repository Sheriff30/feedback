import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';

import { Spinner } from '@components/ui';

import { Toaster } from '@components/shared';

import { useAppTranslation } from '@hooks/shared';

/** The app's frame. Each page brings its own bar. */
export default function AppLayout() {
  const { t } = useAppTranslation('feedback');

  return (
    <>
      <Toaster />
      <a
        href="#main"
        className="bg-navy focus-ring sr-only z-50 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('skip')}
      </a>
      <main id="main" tabIndex={-1} className="min-h-dvh outline-none">
        <Suspense
          fallback={
            <div className="flex h-dvh items-center justify-center">
              <Spinner size="lg" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </>
  );
}
