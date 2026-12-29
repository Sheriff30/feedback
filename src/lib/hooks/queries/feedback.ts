'use client';

import { useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';

import { usePathname } from '@contexts';
import { useAuth } from '@hooks/shared';

import { demoBoard } from '@api/handlers/demo';
import { sharedBoard } from '@api/handlers/feedback';

/** The board behind the link when there is one, then the account's own, then the demo; each under its own key, so they never mix. */
export const useBoardStore = () => {
  const slug = /^\/b\/([^/]+)/.exec(usePathname())?.[1];
  const { currentUser } = useAuth();
  const person = currentUser?.userId;
  const isDemo = !slug && !person;
  const store = useMemo(() => (isDemo ? demoBoard : sharedBoard(slug)), [isDemo, slug]);
  return { store, isDemo, queryKey: ['board', slug ?? 'own', person ?? 'visitor'] };
};

export const useBoardQuery = () => {
  const { store, queryKey } = useBoardStore();
  return useQuery({ queryKey, queryFn: store.get });
};
