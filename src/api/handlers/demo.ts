import type { Board, BoardStore } from '@app-types';
import { DEMO_STORAGE_KEY, SAMPLE_BOARD } from '@constants';
import { applyChange, getPersistentData, persistData } from '@utils';

export const readDemo = () => getPersistentData<Board, Board>(DEMO_STORAGE_KEY, SAMPLE_BOARD);

/** A visitor's board: the sample one and whatever they do with it, kept in their own browser. */
export const demoBoard: BoardStore = {
  get: async () => readDemo(),

  async change(change) {
    try {
      persistData(DEMO_STORAGE_KEY, applyChange(readDemo(), change));
    } catch {
      // Storage blocked or full: the change lasts until the page is reloaded.
    }
  },
};

/** Puts the sample back as it was. */
export const resetDemo = () => localStorage.removeItem(DEMO_STORAGE_KEY);
