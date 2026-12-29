import type { FC, ReactNode } from 'react';

import { Spinner } from '@components/ui';

import type { Board } from '@app-types';

import { KitLink } from '@contexts';
import { useBoardQuery } from '@hooks/queries';
import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

import { actionButton } from './actionButton';

const NOTE = 'column rounded-card bg-surface mt-14 flex flex-col items-center gap-6 px-6 py-20 text-center';

/** Waits for the board, then hands it to the page. */
export const BoardGate: FC<{ children: (board: Board) => ReactNode }> = ({ children }) => {
  const { t } = useAppTranslation('feedback');
  const { data, isError, refetch } = useBoardQuery();

  if (data) return children(data);
  if (isError) {
    return (
      <div className={NOTE}>
        <p className="type-h3 text-fg">{t('failed.title')}</p>
        <button type="button" onClick={() => void refetch()} className={actionButton()}>
          {t('failed.retry')}
        </button>
      </div>
    );
  }
  if (data === null) {
    return (
      <div className={NOTE}>
        <h1 className="type-h1 text-fg">{t('failed.missing')}</h1>
        <p className="type-body-1 text-fg-muted">{t('failed.missingText')}</p>
        <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} className={actionButton()}>
          {t('failed.home')}
        </KitLink>
      </div>
    );
  }
  return <Spinner size="lg" className="mx-auto my-48" />;
};
