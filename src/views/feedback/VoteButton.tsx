import type { FC } from 'react';

import type { Feedback } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { ArrowUp } from '@assets/icons';
import { cn } from '@utils';

import { useSendChange } from './useSendChange';

type VoteButtonProps = { item: Feedback; isTall?: boolean; className?: string };

/** One vote each: press to give it, press again to take it back. `isTall` stands up beside its card on a wide window. */
export const VoteButton: FC<VoteButtonProps> = ({ item: { id, title, votes, isVoted }, isTall = false, className }) => {
  const { t } = useAppTranslation('feedback');
  const send = useSendChange();

  return (
    <button
      type="button"
      aria-pressed={isVoted}
      aria-label={t('vote', { title, count: votes })}
      onClick={() => send({ type: 'vote', id, isVoted: !isVoted })}
      className={cn(
        'type-count focus-ring rounded-card relative z-1 flex h-8 w-17.25 shrink-0 cursor-pointer items-center justify-center gap-2 transition-colors',
        isVoted ? 'bg-blue text-white' : 'bg-tag text-fg hover:bg-tag-hover',
        isTall ? 'tablet:h-13.25 tablet:w-10 tablet:flex-col' : 'desktop:h-10',
        className,
      )}
    >
      <ArrowUp aria-hidden className={isVoted ? 'vote-hop text-white' : 'text-blue'} />
      {votes}
    </button>
  );
};
