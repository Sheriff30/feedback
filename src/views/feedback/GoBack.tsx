import type { FC, MouseEvent } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { ArrowBack } from '@assets/icons';
import { cn } from '@utils';

import { useGoBack } from './useGoBack';

type GoBackProps = { href: string; isLight?: boolean };

/** Back to where the person came from, or to `href` when they came straight here. */
export const GoBack: FC<GoBackProps> = ({ href, isLight = false }) => {
  const { t } = useAppTranslation('feedback');
  const goBack = useGoBack(href);

  const handleBack = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    goBack();
  };

  return (
    <KitLink
      href={href}
      onClick={handleBack}
      className={cn(
        'type-h4 focus-ring tablet:gap-3.25 flex w-fit items-center gap-3.25 rounded-xs hover:underline',
        isLight ? 'text-white' : 'text-fg-muted',
      )}
    >
      <ArrowBack aria-hidden className={cn('rtl:-scale-x-100', isLight ? 'text-tag-hover' : 'text-blue')} />
      {t('back')}
    </KitLink>
  );
};
