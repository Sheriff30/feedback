import { useLocation } from 'react-router';

import type { BoardChange } from '@app-types';

import { useKitNavigate } from '@contexts';
import { useChangeBoardMutation } from '@hooks/mutations';
import { useBoardStore } from '@hooks/queries';
import { useAppTranslation, useAuth, useToast } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

/** Sends a visitor to a shared board to the sign-up page, and back here after it. Answers whether they had to go. */
export const useAccountNeeded = () => {
  const { t } = useAppTranslation('feedback');
  const { toast } = useToast();
  const { isDemo } = useBoardStore();
  const { isAuthed } = useAuth();
  const { pathname } = useLocation();
  const navigate = useKitNavigate();

  return () => {
    if (isDemo || isAuthed) return false;
    toast({ title: t('account.needed') });
    navigate(`${FULL_ROUTES_PATH.AUTH.SIGN_UP}?next=${encodeURIComponent(pathname)}`);
    return true;
  };
};

/** Sends a change, and says so if it couldn't be kept. */
export const useSendChange = () => {
  const { t } = useAppTranslation('feedback');
  const { toast } = useToast();
  const { mutate } = useChangeBoardMutation(() => toast({ title: t('failed.change'), tone: 'danger' }));
  const needsAccount = useAccountNeeded();

  return (change: BoardChange) => {
    if (needsAccount()) return false;
    mutate(change);
    return true;
  };
};
