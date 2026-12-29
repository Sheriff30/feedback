import type { FC } from 'react';

import type { Feedback } from '@app-types';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { STAGES } from '@constants';

import { StageDot } from './StageDot';
import { useBoardPath } from './useBoardPath';

/** How much is at each stage, and the way to the roadmap. */
export const RoadmapCard: FC<{ items: Feedback[] }> = ({ items }) => {
  const { t } = useAppTranslation('feedback');
  const path = useBoardPath();

  return (
    <section aria-labelledby="roadmap-title" className="bg-surface rounded-card px-6 pt-4.75 pb-6">
      <div className="flex items-center justify-between">
        <h2 id="roadmap-title" className="type-h3 text-fg">
          {t('roadmap.title')}
        </h2>
        <KitLink
          href={path.roadmap}
          aria-label={t('roadmap.viewAll')}
          className="type-tag text-blue hover:text-blue-soft focus-ring rounded-xs underline transition-colors"
        >
          {t('roadmap.view')}
        </KitLink>
      </div>
      <dl className="mt-6 flex flex-col gap-2">
        {STAGES.map((stage) => (
          <div key={stage} className="type-body-1 text-fg-muted flex items-center gap-4">
            <StageDot status={stage} />
            <dt>{t(`status.${stage}`)}</dt>
            <dd className="type-body-1-bold ms-auto">{items.filter(({ status }) => status === stage).length}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
