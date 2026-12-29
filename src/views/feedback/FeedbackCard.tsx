import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Feedback } from '@app-types';

import { KitLink } from '@contexts';

import { cn } from '@utils';

import { CategoryTag } from './CategoryTag';
import { CommentCount } from './CommentCount';
import { useBoardPath } from './useBoardPath';
import { VoteButton } from './VoteButton';

type FeedbackCardProps = { item: Feedback; as?: 'h1' | 'h2' };

/** One suggestion. In the list the whole card leads to its page; on that page it is only itself. */
export const FeedbackCard: FC<FeedbackCardProps> = ({ item, as: Title = 'h2' }) => {
  const path = useBoardPath();
  const isLink = Title === 'h2';

  return (
    <article className="group bg-surface rounded-card tablet:flex-nowrap tablet:gap-10 tablet:px-8 tablet:py-7 relative flex flex-wrap items-start p-6">
      <VoteButton isTall item={item} className="max-tablet:order-1 max-tablet:mt-4" />
      <div className="w-full min-w-0 grow">
        <Title className={cn('type-card text-fg break-words transition-colors', isLink && 'group-hover:text-blue')}>
          <Conditional>
            <Conditional.If condition={isLink}>
              <KitLink
                href={path.item(item.id)}
                className="after:rounded-card focus-visible:after:outline-blue outline-none after:absolute after:inset-0 focus-visible:after:outline-2"
              >
                <bdi>{item.title}</bdi>
              </KitLink>
            </Conditional.If>
            <Conditional.Else>
              <bdi>{item.title}</bdi>
            </Conditional.Else>
          </Conditional>
        </Title>
        <p className="type-card-text text-fg-muted own-direction tablet:mt-1 tablet:mb-3 mt-2.25 mb-2 break-words whitespace-pre-line">
          {item.detail}
        </p>
        <CategoryTag category={item.category} />
      </div>
      <CommentCount
        count={item.comments.length}
        className="tablet:-ms-4 tablet:self-center max-tablet:order-2 max-tablet:mt-5.5 max-tablet:ms-auto shrink-0"
      />
    </article>
  );
};
