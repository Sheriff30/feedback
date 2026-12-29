import type { FC, ReactNode } from 'react';

import * as SelectPrimitive from '@radix-ui/react-select';

import { ArrowDown, TickIcon } from '@assets/icons';
import { cn } from '@utils';

import { FIELD } from './field';

type ChoiceProps = {
  id?: string;
  /** Said and shown before the chosen one, in the bar. */
  label?: string;
  hintId?: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  isInBar?: boolean;
};

const Shown: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    {children}
    <SelectPrimitive.Icon asChild>
      <ArrowDown className="shrink-0 transition-transform group-data-[state=open]:rotate-180" />
    </SelectPrimitive.Icon>
  </>
);

/** One of a few: how to sort, a category, a state. */
export const Choice: FC<ChoiceProps> = ({ id, label, hintId, options, value, onChange, isInBar = false }) => (
  <SelectPrimitive.Root value={value} onValueChange={onChange}>
    <SelectPrimitive.Trigger
      id={id}
      aria-label={label && `${label} ${options.find((option) => option.value === value)?.label}`}
      aria-describedby={hintId}
      className={cn(
        'group cursor-pointer',
        isInBar
          ? 'type-h4-regular focus-ring data-[state=open]:text-white/75 rounded-xs flex items-center gap-2.25 py-2 text-white transition-colors hover:text-white/75'
          : cn(FIELD, 'text-blue data-[state=open]:border-blue flex h-12 items-center justify-between gap-4 text-start'),
      )}
    >
      <Shown>
        <span className={cn(!isInBar && 'text-fg')}>
          {label}{' '}
          <span className={cn(isInBar && 'type-h4')}>
            <SelectPrimitive.Value />
          </span>
        </span>
      </Shown>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={isInBar ? 30 : 16}
        collisionPadding={16}
        className={cn(
          'bg-surface shadow-menu rounded-card z-60 max-h-(--radix-select-content-available-height) overflow-hidden',
          isInBar ? 'w-64' : 'w-(--radix-select-trigger-width)',
        )}
      >
        <SelectPrimitive.Viewport className="p-0">
          {options.map((option) => (
            <SelectPrimitive.Item
              key={option.value}
              value={option.value}
              className="type-body-1 text-fg-muted data-[highlighted]:text-plum border-border flex h-12 cursor-pointer items-center justify-between border-b px-6 outline-none last:border-b-0"
            >
              <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              <SelectPrimitive.ItemIndicator>
                <TickIcon className="text-plum" />
              </SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>
          ))}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);
