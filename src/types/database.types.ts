import type { Board, Feedback } from './Feedback';

/** The part of the shared Supabase project that belongs to this app: the `feedback` schema. Its tables are reached only through these. */
type Does<TArgs, TReturns = undefined> = { Args: TArgs; Returns: TReturns };

type Functions = {
  get_board: Does<{ slug: string }, Board | null>;
  open_board: Does<Record<PropertyKey, never>, Board>;
  rename_board: Does<{ name: string }>;
  save_request: Does<{ slug: string; request_id: string; title: string; category: string; status: string; detail: string }>;
  delete_request: Does<{ request_id: string }>;
  vote: Does<{ request_id: string; is_voted: boolean }>;
  add_comment: Does<{ comment_id: string; request_id: string; answers: string | null; body: string }>;
  delete_comment: Does<{ comment_id: string }>;
  fill_board: Does<{ items: Feedback[] }>;
};

export type Database = {
  feedback: {
    Tables: Record<never, never>;
    Views: Record<never, never>;
    Functions: Functions;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
