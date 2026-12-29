import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { actionButton } from './actionButton';
import { Panel } from './Panel';

type DeletePanelProps = { title: string; text: string; open: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void };

export const DeletePanel: FC<DeletePanelProps> = ({ title, text, open, onOpenChange, onConfirm }) => {
  const { t } = useAppTranslation('feedback');
  const handleConfirm = () => {
    onOpenChange(false);
    onConfirm();
  };

  return (
    <Panel open={open} onOpenChange={onOpenChange} title={title} text={text}>
      <div className="tablet:flex-row-reverse flex flex-col gap-4">
        <button type="button" onClick={handleConfirm} className={actionButton({ look: 'danger' })}>
          {t('delete.confirm')}
        </button>
        <button type="button" autoFocus onClick={() => onOpenChange(false)} className={actionButton({ look: 'navy' })}>
          {t('delete.cancel')}
        </button>
      </div>
    </Panel>
  );
};
