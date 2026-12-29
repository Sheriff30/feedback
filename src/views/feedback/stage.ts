import type { Status } from '@app-types';

export const STAGE_LINE = {
  suggestion: 'border-transparent',
  planned: 'border-stage-planned',
  'in-progress': 'border-plum',
  live: 'border-stage-live',
} as const satisfies Record<Status, string>;

export const STAGE_DOT = {
  suggestion: 'bg-pale',
  planned: 'bg-stage-planned',
  'in-progress': 'bg-plum',
  live: 'bg-stage-live',
} as const satisfies Record<Status, string>;
