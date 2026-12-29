import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { CommentsIcon } from '@assets/icons';
import { cn } from '@utils';

type CommentCountProps = { count: number; isSmall?: boolean; className?: string };

export const CommentCount: FC<CommentCountProps> = ({ count, isSmall = false, className }) => {
  const { t } = useAppTranslation('feedback');

  return (
    <span className={cn('text-fg type-count flex items-center gap-2', !isSmall && 'tablet:type-body-1-bold', className)}>
      <CommentsIcon className="text-tag-hover" />
      <span aria-hidden className={cn('min-w-4.5 text-center', count === 0 && 'opacity-50')}>
        {count}
      </span>
      <span className="sr-only">{t('comments', { count })}</span>
    </span>
  );
};
