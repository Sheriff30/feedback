import type { Board, BoardChange, Comment, Feedback, Person } from '@app-types';
import type { SORTS } from '@constants';

export type Sort = (typeof SORTS)[number];

/** As the database makes it: from the name, never from the email, since comments are public. */
export const usernameOf = (name: string) =>
  name
    .replaceAll(/[^\p{L}\p{N}]+/gu, '')
    .toLowerCase()
    .slice(0, 20) || 'member';

export const personOf = (name: string): Person => ({ name: name.trim() || 'Member', username: usernameOf(name), avatar: null });

const newComment = (comments: Comment[], { commentId, answers, body, person }: BoardChange & { type: 'comment' }): Comment => {
  const target = comments.find(({ id }) => id === answers);
  return {
    ...person,
    id: commentId,
    parentId: target ? (target.parentId ?? target.id) : null,
    replyingTo: target?.username ?? null,
    body,
    isMine: true,
  };
};

const changeItem = (item: Feedback, change: BoardChange): Feedback => {
  switch (change.type) {
    case 'vote':
      if (item.isVoted === change.isVoted) return item;
      return { ...item, isVoted: change.isVoted, votes: item.votes + (change.isVoted ? 1 : -1) };
    case 'comment':
      return { ...item, comments: [...item.comments, newComment(item.comments, change)] };
    case 'deleteComment':
      return { ...item, comments: item.comments.filter(({ id, parentId }) => id !== change.commentId && parentId !== change.commentId) };
    default:
      return item;
  }
};

/** What a change does to the board. The demo keeps the answer; an account shows it while the database does the same. */
export const applyChange = (board: Board, change: BoardChange): Board => {
  switch (change.type) {
    case 'rename':
      return { ...board, name: change.name };
    case 'delete':
      return { ...board, items: board.items.filter(({ id }) => id !== change.id) };
    case 'save': {
      const { draft } = change;
      if (board.items.some(({ id }) => id === draft.id)) {
        return { ...board, items: board.items.map((item) => (item.id === draft.id ? { ...item, ...draft } : item)) };
      }
      const item: Feedback = { ...draft, status: 'suggestion', votes: 0, isVoted: false, isMine: true, comments: [] };
      return { ...board, items: [...board.items, item] };
    }
    default:
      return { ...board, items: board.items.map((item) => (item.id === change.id ? changeItem(item, change) : item)) };
  }
};

const BY = {
  mostVotes: (a: Feedback, b: Feedback) => b.votes - a.votes,
  leastVotes: (a: Feedback, b: Feedback) => a.votes - b.votes,
  mostComments: (a: Feedback, b: Feedback) => b.comments.length - a.comments.length,
  leastComments: (a: Feedback, b: Feedback) => a.comments.length - b.comments.length,
} as const satisfies Record<Sort, (a: Feedback, b: Feedback) => number>;

export const sortFeedback = (items: Feedback[], sort: Sort) => [...items].sort(BY[sort]);

/** Comments with their replies under them, in the order they were written. */
export const threadsOf = (comments: Comment[]) =>
  comments
    .filter(({ parentId }) => !parentId)
    .map((comment) => ({ comment, replies: comments.filter(({ parentId }) => parentId === comment.id) }));
