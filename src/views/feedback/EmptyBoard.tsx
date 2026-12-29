import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Board } from '@app-types';

import { useFillBoardMutation } from '@hooks/mutations';
import { useAppTranslation, useAuth, useToast } from '@hooks/shared';

import { AddButton } from './AddButton';
import { useCopyLink } from './useCopyLink';

const QUIET = 'type-h4 text-blue hover:text-blue-soft focus-ring cursor-pointer rounded-xs underline transition-colors disabled:opacity-50';

/** No suggestions to show. The owner of a new board also gets something to fill it with, and its link. */
export const EmptyBoard: FC<{ board: Board }> = ({ board }) => {
  const { t } = useAppTranslation('feedback');
  const { isAuthed } = useAuth();
  const { toast } = useToast();
  const copyLink = useCopyLink();
  const fill = useFillBoardMutation();
  const isNew = isAuthed && board.isOwner && board.items.length === 0;

  const handleFill = () =>
    fill.mutate(undefined, {
      onSuccess: () => toast({ title: t('empty.filled'), tone: 'success' }),
      onError: () => toast({ title: t('failed.change'), tone: 'danger' }),
    });

  return (
    <section className="bg-surface rounded-card tablet:min-h-150 flex min-h-115 flex-col items-center justify-center px-6 text-center">
      <img src="/board/empty.svg" alt="" className="tablet:h-34.25 h-27" />
      <h2 className="type-h1 text-fg tablet:mt-13.25 mt-10">{t('empty.title')}</h2>
      <p className="type-card-text text-fg-muted tablet:mt-4 mt-3.5 max-w-102.5">{t('empty.text')}</p>
      <AddButton className="tablet:mt-12 mt-6" />
      <Conditional.If condition={isNew}>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
          <button type="button" disabled={fill.isPending} onClick={handleFill} className={QUIET}>
            {t('empty.fill')}
          </button>
          <button type="button" onClick={() => copyLink(board)} className={QUIET}>
            {t('empty.share')}
          </button>
        </div>
      </Conditional.If>
    </section>
  );
};
