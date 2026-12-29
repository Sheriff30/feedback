import type { Board } from '@app-types';

import { useAppTranslation, useToast } from '@hooks/shared';

/** Copies the link anyone can read the board at. */
export const useCopyLink = () => {
  const { t } = useAppTranslation('feedback');
  const { toast } = useToast();

  return ({ slug }: Board) => {
    // Not there at all on a page that isn't secure.
    const { clipboard } = navigator as { clipboard?: Clipboard };
    const copying = clipboard?.writeText(`${window.location.origin}/b/${slug}`) ?? Promise.reject(new Error('no clipboard'));
    copying.then(
      () => toast({ title: t('account.copied'), tone: 'success' }),
      () => toast({ title: t('account.copyFailed'), tone: 'danger' }),
    );
  };
};
