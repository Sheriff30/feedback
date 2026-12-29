import type { FC, ReactNode } from 'react';

import { Conditional } from '@components/utils';

type LabelledProps = { id: string; label: string; hint?: string; error?: string; children: ReactNode };

/** A field with its name and a line of help above it, and what is wrong with it below. */
export const Labelled: FC<LabelledProps> = ({ id, label, hint, error, children }) => (
  <div>
    <label htmlFor={id} className="type-h4 text-fg block">
      {label}
    </label>
    <Conditional.If condition={!!hint}>
      <p id={`${id}-hint`} className="type-h4-regular text-fg-muted tablet:mt-0.5 mt-0.75">
        {hint}
      </p>
    </Conditional.If>
    <div className="mt-4">{children}</div>
    <p id={`${id}-error`} role={error ? 'alert' : undefined} className="type-h4-regular text-danger mt-1 empty:hidden">
      {error}
    </p>
  </div>
);
