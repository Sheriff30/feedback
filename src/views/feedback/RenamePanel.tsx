import { type FC, type SubmitEvent, useId, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { LONGEST } from '@constants';
import { cn } from '@utils';

import { actionButton } from './actionButton';
import { FIELD, FIELD_WRONG } from './field';
import { Labelled } from './Labelled';
import { Panel } from './Panel';
import { useSendChange } from './useSendChange';

type RenamePanelProps = { name: string; open: boolean; onOpenChange: (open: boolean) => void };

const RenameForm: FC<{ name: string; onDone: () => void }> = ({ name, onDone }) => {
  const { t } = useAppTranslation('feedback');
  const send = useSendChange();
  const id = useId();
  const [value, setValue] = useState(name);
  const [isWrong, setIsWrong] = useState(false);

  const handleSave = (event: SubmitEvent) => {
    event.preventDefault();
    const next = value.trim();
    if (!next) return setIsWrong(true);
    send({ type: 'rename', name: next });
    onDone();
  };

  return (
    <form noValidate onSubmit={handleSave} className="flex flex-col gap-6">
      <Labelled id={id} label={t('account.name')} error={isWrong ? t('form.empty') : undefined}>
        <input
          id={id}
          value={value}
          maxLength={LONGEST.name}
          autoComplete="off"
          aria-invalid={isWrong}
          aria-describedby={`${id}-error`}
          onChange={(event) => setValue(event.target.value)}
          className={cn(FIELD, 'own-direction h-12', isWrong && FIELD_WRONG)}
        />
      </Labelled>
      <button type="submit" className={actionButton()}>
        {t('account.saveName')}
      </button>
    </form>
  );
};

export const RenamePanel: FC<RenamePanelProps> = ({ name, open, onOpenChange }) => {
  const { t } = useAppTranslation('feedback');

  return (
    <Panel isForm open={open} onOpenChange={onOpenChange} title={t('account.rename')} text={t('account.renameText')}>
      <RenameForm name={name} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
