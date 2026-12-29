import type { FC } from 'react';

import type { Status } from '@app-types';

import { cn } from '@utils';

import { STAGE_DOT } from './stage';

export const StageDot: FC<{ status: Status }> = ({ status }) => (
  <span aria-hidden className={cn('size-2 shrink-0 rounded-full', STAGE_DOT[status])} />
);
