import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Comment, Feedback, Person } from '@app-types';

import { useBoardStore } from '@hooks/queries';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { SAMPLE_PERSON } from '@constants';
import { personOf, threadsOf } from '@utils';

import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { useSendChange } from './useSendChange';

type CommentsProps = { item: Feedback; isOwner: boolean };

/** What people said about it, in threads, and a place to say more. */
export const Comments: FC<CommentsProps> = ({ item, isOwner }) => {
  const { t } = useAppTranslation('feedback');
  const { currentUser } = useAuth();
  const { isDemo } = useBoardStore();
  const send = useSendChange();
  const person: Person = isDemo ? SAMPLE_PERSON : personOf(currentUser?.name ?? '');

  const handlePost = (answers: string | null, body: string) =>
    send({ type: 'comment', id: item.id, commentId: crypto.randomUUID(), answers, body, person });
  const handleDelete = (commentId: string) => void send({ type: 'deleteComment', id: item.id, commentId });
  const show = (comment: Comment) => (
    <CommentItem comment={comment} canDelete={isOwner || comment.isMine} onReply={handlePost} onDelete={handleDelete} />
  );

  return (
    <>
      <Conditional.If condition={item.comments.length > 0}>
        <section aria-labelledby="comments-title" className="bg-surface rounded-card tablet:px-8 tablet:pb-8 mt-6 p-6">
          <h2 id="comments-title" className="type-h3 text-fg">
            {t('comments', { count: item.comments.length })}
          </h2>
          <ul className="divide-border tablet:mt-7 mt-6 divide-y">
            {threadsOf(item.comments).map(({ comment, replies }) => (
              <li key={comment.id} className="tablet:py-8 tablet:first:pt-0 tablet:last:pb-0 py-6 first:pt-0 last:pb-0">
                {show(comment)}
                <Conditional.If condition={replies.length > 0}>
                  <ul className="border-border tablet:ms-5 tablet:mt-8 tablet:gap-8 tablet:ps-6 mt-6 flex flex-col gap-6 border-s ps-6">
                    {replies.map((reply) => (
                      <li key={reply.id}>{show(reply)}</li>
                    ))}
                  </ul>
                </Conditional.If>
              </li>
            ))}
          </ul>
        </section>
      </Conditional.If>

      <section aria-labelledby="add-title" className="bg-surface rounded-card tablet:p-8 tablet:pt-6 mt-6 p-6">
        <h2 id="add-title" className="type-h3 text-fg mb-6">
          {t('detail.addComment')}
        </h2>
        <CommentForm
          label={t('detail.addComment')}
          hint={t('detail.hint')}
          submit={t('detail.post')}
          onPost={(body) => handlePost(null, body)}
        />
      </section>
    </>
  );
};
