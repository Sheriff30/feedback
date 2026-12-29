import type { CATEGORIES, STATUSES } from '@constants';

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export type Person = { name: string; username: string; avatar: string | null };

/** A reply has the comment that opened its thread as `parentId`, and the name it answers in `replyingTo`. */
export type Comment = Person & { id: string; parentId: string | null; replyingTo: string | null; body: string; isMine: boolean };

export type Feedback = {
  id: string;
  title: string;
  category: Category;
  status: Status;
  detail: string;
  votes: number;
  isVoted: boolean;
  isMine: boolean;
  comments: Comment[];
};

export type Board = {
  name: string;
  /** The end of the public link; the demo has none. */
  slug: string | null;
  isOwner: boolean;
  items: Feedback[];
};

export type FeedbackDraft = Pick<Feedback, 'id' | 'title' | 'category' | 'status' | 'detail'>;

/** Everything that can be done to a board. */
export type BoardChange =
  /** New feedback, or new words for old. */
  | { type: 'save'; draft: FeedbackDraft }
  | { type: 'delete'; id: string }
  | { type: 'vote'; id: string; isVoted: boolean }
  /** `answers` is the comment being replied to. */
  | { type: 'comment'; id: string; commentId: string; answers: string | null; body: string; person: Person }
  | { type: 'deleteComment'; id: string; commentId: string }
  | { type: 'rename'; name: string };

/** Where a board lives: the database, or a visitor's own browser. */
export type BoardStore = {
  get: () => Promise<Board | null>;
  change: (change: BoardChange) => Promise<void>;
};
