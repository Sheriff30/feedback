import type { FC } from 'react';
import { Navigate, useParams } from 'react-router';

import { Conditional } from '@components/utils';

import type { Board } from '@app-types';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { actionButton, BoardGate, Comments, FeedbackCard, GoBack, useBoardPath } from '@views/feedback';

const Detail: FC<{ board: Board }> = ({ board }) => {
  const { t } = useAppTranslation('feedback');
  const { id } = useParams();
  const path = useBoardPath();
  const item = board.items.find((entry) => entry.id === id);

  // Deleted, or never there.
  if (!item) return <Navigate to={path.home} replace />;

  return (
    <div className="detail-column tablet:pt-14 tablet:pb-32 desktop:pt-20 pt-6 pb-22">
      <div className="tablet:min-h-11 flex min-h-10 items-center justify-between gap-4">
        <GoBack href={path.home} />
        <Conditional.If condition={board.isOwner || item.isMine}>
          <KitLink href={path.edit(item.id)} className={actionButton({ look: 'blue' })}>
            {t('detail.edit')}
          </KitLink>
        </Conditional.If>
      </div>
      <div className="mt-6">
        <FeedbackCard as="h1" item={item} />
      </div>
      <Comments key={item.id} item={item} isOwner={board.isOwner} />
    </div>
  );
};

/** One piece of feedback, and what people said about it. */
export default function DetailPage() {
  return <BoardGate>{(board) => <Detail board={board} />}</BoardGate>;
}
