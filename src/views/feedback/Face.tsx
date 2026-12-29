import type { FC } from 'react';

import { Conditional } from '@components/utils';

type FaceProps = { name: string; avatar: string | null };

const COLORS = ['bg-blue', 'bg-navy', 'bg-plum', 'bg-fg-muted'] as const;
/** The same name always gets the same colour. */
const colorOf = (name: string) => COLORS[[...name].reduce((sum, letter) => sum + (letter.codePointAt(0) ?? 0), 0) % COLORS.length];

/** Who is speaking: their picture, or their first letters. */
export const Face: FC<FaceProps> = ({ name, avatar }) => {
  const letters = name
    .split(/\s+/)
    .slice(0, 2)
    .map(([first]) => first)
    .join('');

  return (
    <Conditional>
      <Conditional.If condition={!!avatar}>
        <img src={`/avatars/${avatar}.jpg`} alt="" width={40} height={40} loading="lazy" className="size-10 shrink-0 rounded-full" />
      </Conditional.If>
      <Conditional.Else>
        <span
          aria-hidden
          className={`type-h4 flex size-10 shrink-0 items-center justify-center rounded-full text-white uppercase ${colorOf(name)}`}
        >
          {letters}
        </span>
      </Conditional.Else>
    </Conditional>
  );
};
