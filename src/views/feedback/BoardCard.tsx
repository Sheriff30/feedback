import type { FC, ReactNode } from 'react';

import type { Board } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { AccountMenu } from './AccountMenu';

/** Whose board it is, on the design's colours: a card, or the bar on top of a phone. */
export const BoardCard: FC<{ board: Board; children?: ReactNode }> = ({ board, children }) => {
  const { t } = useAppTranslation('feedback');

  return (
    <header className="board-cover tablet:rounded-card tablet:h-full tablet:flex-col-reverse tablet:items-stretch tablet:p-6 desktop:h-34.25 flex h-18 items-center justify-between gap-3 px-6 text-white">
      <div className="min-w-0">
        <h1 className="type-h2 truncate">
          <bdi>{board.name}</bdi>
        </h1>
        <p className="type-sub opacity-90">{t('boardOf')}</p>
      </div>
      <div className="flex items-center justify-end gap-4">
        <AccountMenu board={board} />
        {children}
      </div>
    </header>
  );
};
