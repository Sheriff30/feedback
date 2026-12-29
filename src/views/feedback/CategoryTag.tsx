import type { FC } from 'react';

import type { Category } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

export const CategoryTag: FC<{ category: Category }> = ({ category }) => {
  const { t } = useAppTranslation('feedback');
  return <span className="type-tag bg-tag text-blue rounded-card flex h-7.5 w-fit items-center px-4">{t(`category.${category}`)}</span>;
};
