import { type FC, useState } from 'react';
import { useLocation, useParams } from 'react-router';

import { useQueryClient } from '@tanstack/react-query';

import { DropdownMenu } from '@components/ui';
import { Conditional } from '@components/utils';

import type { Board } from '@app-types';

import { KitLink, useSetLanguage } from '@contexts';
import { useAppTranslation, useAuth, useToast } from '@hooks/shared';

import { resetDemo } from '@api/handlers/demo';
import { LANGUAGES } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';

import { RenamePanel } from './RenamePanel';
import { useCopyLink } from './useCopyLink';

import { Languages, Link, LogIn, LogOut, PencilLine, RotateCcw, SquareStack, UserPlus, UserRound } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 font-medium';

/** Whose board this is: a way in for a visitor, the person's own menu once signed in. */
export const AccountMenu: FC<{ board: Board }> = ({ board }) => {
  const { t, isRTL } = useAppTranslation('feedback');
  const { currentUser, isAuthed, signOut } = useAuth();
  const { slug } = useParams();
  const { pathname } = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const setLanguage = useSetLanguage();
  const copyLink = useCopyLink();
  const [isRenaming, setIsRenaming] = useState(false);

  const name = currentUser?.name.trim() || currentUser?.email || '';
  const [initial] = name;
  /** Back to the page they were on, once they are in. */
  const next = `?next=${encodeURIComponent(pathname)}`;
  const other = isRTL ? LANGUAGES.EN : LANGUAGES.AR;
  const isMine = isAuthed && board.isOwner;

  const handleReset = () => {
    resetDemo();
    void queryClient.invalidateQueries({ queryKey: ['board'] });
    toast({ title: t('account.resetDone'), tone: 'success' });
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenu.Trigger
          aria-label={isAuthed ? t('account.open', { name }) : t('account.guest')}
          className="type-h4 h-8 shrink-0 cursor-pointer rounded-full"
        >
          <Conditional>
            <Conditional.If condition={isAuthed}>
              <span className="text-plum flex size-8 items-center justify-center rounded-full bg-white uppercase">{initial}</span>
            </Conditional.If>
            <Conditional.Else>
              <span className="hover:text-plum tablet:px-3 flex h-full items-center gap-1.5 rounded-full border border-white/75 px-2 text-white transition-colors hover:bg-white">
                <UserRound aria-hidden className="size-4" />
                <span className="max-tablet:sr-only">{t('account.join')}</span>
              </span>
            </Conditional.Else>
          </Conditional>
        </DropdownMenu.Trigger>

        <DropdownMenu.Content align="end" sideOffset={10} collisionPadding={16} className="bg-surface shadow-menu rounded-card w-68 p-2">
          <DropdownMenu.Label className="px-3 py-2">
            <bdi className="type-h4 text-fg block truncate">{isAuthed ? name : t(slug ? 'account.visiting' : 'account.demo')}</bdi>
            <bdi className="type-h4-regular text-fg-muted block truncate">
              {isAuthed ? currentUser?.email : t(slug ? 'account.visitingHint' : 'account.demoHint')}
            </bdi>
          </DropdownMenu.Label>
          <DropdownMenu.Separator />
          <Conditional.If condition={!isAuthed}>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}${next}`}>
                <UserPlus aria-hidden />
                {t('account.signUp')}
              </KitLink>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${next}`}>
                <LogIn aria-hidden className="rtl:-scale-x-100" />
                {t('account.signIn')}
              </KitLink>
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
          </Conditional.If>
          <Conditional.If condition={isMine}>
            <DropdownMenu.Item onSelect={() => copyLink(board)} className={ITEM}>
              <Link aria-hidden />
              {t('account.copy')}
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => setIsRenaming(true)} className={ITEM}>
              <PencilLine aria-hidden />
              {t('account.rename')}
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
          </Conditional.If>
          <Conditional.If condition={isAuthed && !board.isOwner}>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={FULL_ROUTES_PATH.HOME.INDEX}>
                <SquareStack aria-hidden />
                {t('account.mine')}
              </KitLink>
            </DropdownMenu.Item>
          </Conditional.If>
          <DropdownMenu.Item lang={other} onSelect={() => setLanguage(other)} className={ITEM}>
            <Languages aria-hidden />
            {t('account.language')}
          </DropdownMenu.Item>
          <Conditional.If condition={isAuthed}>
            <DropdownMenu.Item onSelect={signOut} className={ITEM}>
              <LogOut aria-hidden className="rtl:-scale-x-100" />
              {t('account.signOut')}
            </DropdownMenu.Item>
          </Conditional.If>
          <Conditional.If condition={!isAuthed && !slug}>
            <DropdownMenu.Item onSelect={handleReset} className={ITEM}>
              <RotateCcw aria-hidden />
              {t('account.reset')}
            </DropdownMenu.Item>
          </Conditional.If>
        </DropdownMenu.Content>
      </DropdownMenu>

      <RenamePanel name={board.name} open={isRenaming} onOpenChange={setIsRenaming} />
    </>
  );
};
