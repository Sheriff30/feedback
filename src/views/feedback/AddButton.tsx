import type { FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { actionButton } from './actionButton';
import { useBoardPath } from './useBoardPath';

export const AddButton: FC<{ className?: string }> = ({ className }) => {
  const { t } = useAppTranslation('feedback');
  const path = useBoardPath();

  return (
    <KitLink href={path.create} className={actionButton({ className })}>
      <span aria-hidden className="me-1">
        +
      </span>
      {t('add')}
    </KitLink>
  );
};
