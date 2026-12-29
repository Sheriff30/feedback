'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Board, BoardChange } from '@app-types';

import { readDemo } from '@api/handlers/demo';
import { fillBoard } from '@api/handlers/feedback';
import { applyChange } from '@utils';

import { useBoardStore } from '../queries/feedback';

/** One change to the board. It shows at once, and is taken back if it can't be saved: `onFailed` says so, even from another page. */
export function useChangeBoardMutation(onFailed: () => void) {
  const queryClient = useQueryClient();
  const { store, queryKey } = useBoardStore();

  return useMutation({
    // One after another, in the order they were made.
    scope: { id: 'board' },
    mutationFn: store.change,
    onMutate: (change: BoardChange) => {
      void queryClient.cancelQueries({ queryKey });
      const before = queryClient.getQueryData<Board>(queryKey);
      queryClient.setQueryData<Board>(queryKey, (board) => board && applyChange(board, change));
      return { before };
    },
    onError: (_error, _change, context) => {
      onFailed();
      if (context) queryClient.setQueryData(queryKey, context.before);
      return queryClient.invalidateQueries({ queryKey });
    },
  });
}

/** Brings the demo, with whatever was done to it, into an account's empty board. */
export function useFillBoardMutation() {
  const queryClient = useQueryClient();
  const { queryKey } = useBoardStore();

  return useMutation({ mutationFn: () => fillBoard(readDemo().items), onSettled: () => queryClient.invalidateQueries({ queryKey }) });
}
