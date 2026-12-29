import { type FC, type SubmitEvent, useId, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import { LONGEST } from '@constants';
import { cn } from '@utils';

import { actionButton } from './actionButton';
import { FIELD, FIELD_WRONG } from './field';

type CommentFormProps = {
  label: string;
  hint: string;
  submit: string;
  /** Beside its button, under the comment it answers. */
  isReply?: boolean;
  /** Answers whether the comment was taken. */
  onPost: (body: string) => boolean;
};

export const CommentForm: FC<CommentFormProps> = ({ label, hint, submit, isReply = false, onPost }) => {
  const { t } = useAppTranslation('feedback');
  const id = useId();
  const [body, setBody] = useState('');
  const [isWrong, setIsWrong] = useState(false);

  const handlePost = (event: SubmitEvent) => {
    event.preventDefault();
    const text = body.trim();
    if (!text) return setIsWrong(true);
    if (onPost(text)) setBody('');
  };
  const handleType = (value: string) => {
    setBody(value);
    setIsWrong(false);
  };

  return (
    <form noValidate onSubmit={handlePost} className={cn(isReply && 'tablet:flex-row flex flex-col items-start gap-4')}>
      <div className="w-full grow">
        <textarea
          aria-label={label}
          autoFocus={isReply}
          value={body}
          maxLength={LONGEST.comment}
          placeholder={hint}
          aria-invalid={isWrong}
          aria-describedby={`${id}-error`}
          onChange={(event) => handleType(event.target.value)}
          className={cn(FIELD, 'own-direction h-20 resize-none py-4', isWrong && FIELD_WRONG)}
        />
        <p id={`${id}-error`} role={isWrong ? 'alert' : undefined} className="type-h4-regular text-danger mt-1 empty:hidden">
          {isWrong && t('form.empty')}
        </p>
      </div>
      <Conditional>
        <Conditional.If condition={isReply}>
          <button type="submit" className={actionButton({ className: 'max-tablet:self-end' })}>
            {submit}
          </button>
        </Conditional.If>
        <Conditional.Else>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="type-body-2 text-fg-muted">{t('detail.left', { count: LONGEST.comment - body.length })}</p>
            <button type="submit" className={actionButton()}>
              {submit}
            </button>
          </div>
        </Conditional.Else>
      </Conditional>
    </form>
  );
};
