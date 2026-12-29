import { type FC, useState } from 'react';

import { Conditional } from '@components/utils';

import type { Comment } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { CommentForm } from './CommentForm';
import { DeletePanel } from './DeletePanel';
import { Face } from './Face';
import { useAccountNeeded } from './useSendChange';

type CommentItemProps = {
  comment: Comment;
  canDelete: boolean;
  onReply: (answers: string, body: string) => boolean;
  onDelete: (commentId: string) => void;
};

const LINK = 'type-tag focus-ring cursor-pointer rounded-xs hover:underline';

export const CommentItem: FC<CommentItemProps> = ({ comment, canDelete, onReply, onDelete }) => {
  const { t } = useAppTranslation('feedback');
  const needsAccount = useAccountNeeded();
  const [isReplying, setIsReplying] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { id, name, username, avatar, replyingTo, body } = comment;

  const handleReply = () => {
    if (!needsAccount()) setIsReplying((was) => !was);
  };
  const handlePost = (text: string) => {
    const wasTaken = onReply(id, text);
    if (wasTaken) setIsReplying(false);
    return wasTaken;
  };

  return (
    <article>
      <div className="tablet:gap-8 flex items-center gap-4">
        <Face name={name} avatar={avatar} />
        <p className="min-w-0 grow">
          <bdi className="type-h4 text-fg block truncate">{name}</bdi>
          <bdi className="type-h4-regular text-fg-muted block truncate">@{username}</bdi>
        </p>
        <Conditional.If condition={canDelete}>
          <button
            type="button"
            aria-label={t('detail.deleteOf', { name })}
            onClick={() => setIsDeleting(true)}
            className={`${LINK} text-fg-muted hover:text-danger`}
          >
            {t('detail.delete')}
          </button>
        </Conditional.If>
        <button
          type="button"
          aria-expanded={isReplying}
          aria-label={t('detail.replyTo', { name })}
          onClick={handleReply}
          className={`${LINK} text-blue`}
        >
          {t('detail.reply')}
        </button>
      </div>
      <p className="type-body-2 text-fg-muted own-direction tablet:ms-18 tablet:mt-4.25 mt-4 break-words whitespace-pre-line">
        <Conditional.If condition={!!replyingTo}>
          <bdi className="text-plum font-bold">@{replyingTo}</bdi>{' '}
        </Conditional.If>
        {body}
      </p>
      <Conditional.If condition={isReplying}>
        <div className="tablet:ms-18 mt-6">
          <CommentForm
            isReply
            label={t('detail.replyTo', { name })}
            hint={t('detail.replyHint')}
            submit={t('detail.postReply')}
            onPost={handlePost}
          />
        </div>
      </Conditional.If>
      <DeletePanel
        title={t('delete.commentTitle')}
        text={t('delete.comment')}
        open={isDeleting}
        onOpenChange={setIsDeleting}
        onConfirm={() => onDelete(id)}
      />
    </article>
  );
};
