import type { Board, BoardChange, BoardStore, Feedback } from '@app-types';

// Loaded once someone signs in or opens a shared board: a visitor trying the demo never downloads Supabase.
const database = async () => (await import('@api/config/SupabaseClient')).supabase;

const send = async (change: BoardChange, slug: string) => {
  const db = await database();
  switch (change.type) {
    case 'save': {
      const { id, title, category, status, detail } = change.draft;
      return db.rpc('save_request', { slug, request_id: id, title, category, status, detail });
    }
    case 'delete':
      return db.rpc('delete_request', { request_id: change.id });
    case 'vote':
      return db.rpc('vote', { request_id: change.id, is_voted: change.isVoted });
    case 'comment':
      return db.rpc('add_comment', { comment_id: change.commentId, request_id: change.id, answers: change.answers, body: change.body });
    case 'deleteComment':
      return db.rpc('delete_comment', { comment_id: change.commentId });
    case 'rename':
      return db.rpc('rename_board', { name: change.name });
  }
};

const read = async (slug?: string): Promise<Board | null> => {
  const db = await database();
  const { data, error } = await (slug ? db.rpc('get_board', { slug }) : db.rpc('open_board'));
  if (error) throw error;
  return data;
};

/** A board in the database: the one behind a link, or the signed-in person's own. */
export const sharedBoard = (slug?: string): BoardStore => {
  let own = slug;
  return {
    async get() {
      const board = await read(slug);
      own = board?.slug ?? slug;
      return board;
    },
    async change(change) {
      own ??= (await read())?.slug ?? '';
      const { error } = await send(change, own);
      if (error) throw error;
    },
  };
};

/** Puts feedback into the account's board while it is empty. */
export const fillBoard = async (items: Feedback[]) => {
  const { error } = await (await database()).rpc('fill_board', { items });
  if (error) throw error;
};
