import { type FC, type ReactNode, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { CloseIcon, MenuIcon } from '@assets/icons';

/** On a phone, the filters and the roadmap's numbers wait behind a button. */
export const PhoneMenu: FC<{ children: ReactNode }> = ({ children }) => {
  const { t } = useAppTranslation('feedback');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DialogPrimitive.Root modal={false} open={isOpen} onOpenChange={setIsOpen}>
      <DialogPrimitive.Trigger
        aria-label={isOpen ? t('closeMenu') : t('menu')}
        className="focus-ring tablet:hidden -m-3 flex size-11 cursor-pointer items-center justify-center rounded-sm"
      >
        <Conditional>
          <Conditional.If condition={isOpen}>
            <CloseIcon />
          </Conditional.If>
          <Conditional.Else>
            <MenuIcon />
          </Conditional.Else>
        </Conditional>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <button
          type="button"
          tabIndex={-1}
          aria-label={t('closeMenu')}
          onClick={() => setIsOpen(false)}
          className="bg-overlay tablet:hidden fixed inset-x-0 top-18 bottom-0 z-40"
        />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="bg-canvas data-[state=open]:animate-in data-[state=open]:slide-in-from-right rtl:data-[state=open]:slide-in-from-left tablet:hidden fixed end-0 top-18 bottom-0 z-50 flex w-67.75 flex-col gap-6 overflow-y-auto p-6 outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{t('menu')}</DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
