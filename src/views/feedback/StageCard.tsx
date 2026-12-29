import type { FC } from 'react';

import type { Feedback } from '@app-types';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';

import { CategoryTag } from './CategoryTag';
import { CommentCount } from './CommentCount';
import { StageDot } from './StageDot';
import { STAGE_LINE } from './stage';
import { useBoardPath } from './useBoardPath';
import { VoteButton } from './VoteButton';

/** Feedback on the roadmap, under its stage's colour. */
export const StageCard: FC<{ item: Feedback }> = ({ item }) => {
  const { t } = useAppTranslation('feedback');
  const path = useBoardPath();

  return (
    <article
      className={cn(
        'group bg-surface rounded-box tablet:max-desktop:px-5 tablet:max-desktop:pt-5 desktop:px-8 desktop:pt-6.25 desktop:pb-8 relative border-t-6 px-6 pt-4 pb-6',
        STAGE_LINE[item.status],
      )}
    >
      <p className="type-stage-text text-fg-muted tablet:gap-4 flex items-center gap-2">
        <StageDot status={item.status} />
        {t(`status.${item.status}`)}
      </p>
      <h3 className="type-stage text-fg group-hover:text-blue tablet:max-desktop:mt-3.5 desktop:mt-2 mt-4 break-words transition-colors">
        <KitLink
          href={path.item(item.id)}
          className="after:rounded-box focus-visible:after:outline-blue outline-none after:absolute after:inset-0 focus-visible:after:outline-2"
        >
          <bdi>{item.title}</bdi>
        </KitLink>
      </h3>
      <p className="type-stage-text text-fg-muted own-direction tablet:max-desktop:mb-6 desktop:mt-1 desktop:mb-4 mt-2.25 mb-2 break-words">
        {item.detail}
      </p>
      <CategoryTag category={item.category} />
      <div className="mt-4 flex items-center justify-between">
        <VoteButton item={item} />
        <CommentCount isSmall count={item.comments.length} className="desktop:type-body-1-bold" />
      </div>
    </article>
  );
};
