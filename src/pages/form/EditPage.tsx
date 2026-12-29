import type { FC } from 'react';
import { Navigate, useParams } from 'react-router';

import type { Board, FeedbackDraft } from '@app-types';

import { useKitNavigate } from '@contexts';

import { BoardGate, FeedbackForm, useBoardPath, useGoBack, useSendChange } from '@views/feedback';

const Edit: FC<{ board: Board }> = ({ board }) => {
  const { id = '' } = useParams();
  const path = useBoardPath();
  const navigate = useKitNavigate();
  const send = useSendChange();
  const goBack = useGoBack(path.item(id));
  const item = board.items.find((entry) => entry.id === id);

  if (!item || !(board.isOwner || item.isMine)) return <Navigate to={item ? path.item(id) : path.home} replace />;

  const handleSave = (draft: FeedbackDraft) => {
    if (send({ type: 'save', draft })) goBack();
  };
  const handleDelete = () => {
    if (send({ type: 'delete', id })) navigate(path.home, { replace: true });
  };

  return <FeedbackForm item={item} canMove={board.isOwner} backHref={path.item(id)} onSave={handleSave} onDelete={handleDelete} />;
};

export default function EditPage() {
  return <BoardGate>{(board) => <Edit board={board} />}</BoardGate>;
}
