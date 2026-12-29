import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { CATEGORIES } from '@constants';
import { cn } from '@utils';

type FilterCardProps = { value: string; onChange: (value: string) => void };

/** Which kind of feedback to show. */
export const FilterCard: FC<FilterCardProps> = ({ value, onChange }) => {
  const { t } = useAppTranslation('feedback');

  return (
    <section aria-label={t('filters')} className="bg-surface rounded-card tablet:max-desktop:h-full p-6">
      <ul className="flex flex-wrap gap-x-2 gap-y-3.5">
        {(['all', ...CATEGORIES] as const).map((category) => (
          <li key={category}>
            <button
              type="button"
              aria-pressed={value === category}
              onClick={() => onChange(category)}
              className={cn(
                'type-tag focus-ring rounded-card flex h-7.5 min-w-12 cursor-pointer items-center justify-center px-4 transition-colors',
                value === category ? 'bg-blue text-white' : 'bg-tag text-blue hover:bg-tag-hover',
              )}
            >
              {t(`category.${category}`)}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
