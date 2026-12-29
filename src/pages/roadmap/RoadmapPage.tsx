import { type FC, useState } from 'react';

import { Conditional } from '@components/utils';

import type { Board, Status } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { STAGES } from '@constants';
import { cn, sortFeedback } from '@utils';
import { AddButton, BoardGate, GoBack, STAGE_DOT, StageCard, useBoardPath } from '@views/feedback';

const Roadmap: FC<{ board: Board }> = ({ board }) => {
  const { t } = useAppTranslation('feedback');
  const path = useBoardPath();
  /** On a phone, one stage at a time. */
  const [chosen, setChosen] = useState<Status>('in-progress');
  const columns = STAGES.map((stage) => ({
    stage,
    items: sortFeedback(
      board.items.filter(({ status }) => status === stage),
      'mostVotes',
    ),
  }));

  return (
    <div className="tablet:column tablet:pt-14 tablet:pb-32 desktop:pt-19.5 pb-14">
      <header className="bg-navy tablet:rounded-card tablet:h-28.25 tablet:px-8 desktop:pe-10 flex h-25 items-center justify-between gap-4 px-6 text-white">
        <div>
          <GoBack isLight href={path.home} />
          <h1 className="type-h1 tablet:mt-1 mt-0.75">{t('roadmap.title')}</h1>
        </div>
        <AddButton />
      </header>

      <div className="border-border tablet:hidden grid grid-cols-3 border-b">
        {columns.map(({ stage, items }) => (
          <button
            key={stage}
            type="button"
            aria-pressed={stage === chosen}
            onClick={() => setChosen(stage)}
            className={cn('type-count text-fg focus-ring relative h-15 cursor-pointer', stage !== chosen && 'text-fg/60')}
          >
            {t(`status.${stage}`)} ({items.length})
            <Conditional.If condition={stage === chosen}>
              <span aria-hidden className={cn('absolute inset-x-0 bottom-0 h-1', STAGE_DOT[stage])} />
            </Conditional.If>
          </button>
        ))}
      </div>

      <div className="tablet:mt-8 tablet:grid-cols-3 tablet:gap-2.5 desktop:mt-12 desktop:gap-7.5 max-tablet:column mt-6 grid">
        {columns.map(({ stage, items }) => (
          <section key={stage} aria-labelledby={`${stage}-title`} className={cn('min-w-0', stage !== chosen && 'max-tablet:hidden')}>
            <h2 id={`${stage}-title`} className="type-h3 text-fg tablet:max-desktop:type-h4">
              {t(`status.${stage}`)} ({items.length})
            </h2>
            <p className="type-h4-regular desktop:type-body-1 text-fg-muted mt-1">{t(`stageText.${stage}`)}</p>
            <Conditional>
              <Conditional.If condition={items.length > 0}>
                <ul className="desktop:mt-8 desktop:gap-6 mt-6 flex flex-col gap-4">
                  {items.map((item) => (
                    <li key={item.id}>
                      <StageCard item={item} />
                    </li>
                  ))}
                </ul>
              </Conditional.If>
              <Conditional.Else>
                <p className="type-h4-regular text-fg-muted rounded-card border-border mt-6 border border-dashed p-6 text-center">
                  {t('roadmap.none')}
                </p>
              </Conditional.Else>
            </Conditional>
          </section>
        ))}
      </div>
    </div>
  );
};

/** What is planned, being built, and out. */
export default function RoadmapPage() {
  return <BoardGate>{(board) => <Roadmap board={board} />}</BoardGate>;
}
