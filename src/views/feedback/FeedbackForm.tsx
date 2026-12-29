import { type FC, useId, useState } from 'react';

import { Controller, useForm } from 'react-hook-form';

import { Conditional } from '@components/utils';

import type { Feedback, FeedbackDraft } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { CATEGORIES, LONGEST, STATUSES } from '@constants';
import { cn } from '@utils';

import { actionButton } from './actionButton';
import { Choice } from './Choice';
import { DeletePanel } from './DeletePanel';
import { FIELD, FIELD_WRONG } from './field';
import { GoBack } from './GoBack';
import { Labelled } from './Labelled';
import { useGoBack } from './useGoBack';

type FeedbackFormProps = {
  /** Left out for something new. */
  item?: Feedback;
  /** Only a board's owner moves feedback along. */
  canMove?: boolean;
  backHref: string;
  onSave: (draft: FeedbackDraft) => void;
  onDelete?: () => void;
};

/** New feedback, or an old one's words and state. */
export const FeedbackForm: FC<FeedbackFormProps> = ({ item, canMove = false, backHref, onSave, onDelete }) => {
  const { t } = useAppTranslation('feedback');
  const id = useId();
  const goBack = useGoBack(backHref);
  const [isDeleting, setIsDeleting] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Omit<FeedbackDraft, 'id'>>({
    defaultValues: {
      title: item?.title ?? '',
      category: item?.category ?? 'feature',
      status: item?.status ?? 'suggestion',
      detail: item?.detail ?? '',
    },
  });

  const filled = (value: string) => !!value.trim() || t('form.empty');
  const handleSave = (values: Omit<FeedbackDraft, 'id'>) =>
    onSave({ ...values, id: item?.id ?? crypto.randomUUID(), title: values.title.trim(), detail: values.detail.trim() });
  const categories = CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }));
  const statuses = STATUSES.map((value) => ({ value, label: t(`status.${value}`) }));

  return (
    <div className="tablet:pt-14 tablet:pb-40 desktop:pt-23 form-column pt-8.5 pb-19">
      <GoBack href={backHref} />
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(handleSave)(event)}
        className="bg-surface rounded-card tablet:mt-17 tablet:px-10.5 tablet:pt-13 tablet:pb-10 relative mt-13.75 flex flex-col gap-6 px-6 pt-11 pb-6"
      >
        <img src={item ? '/board/edit.svg' : '/board/new.svg'} alt="" className="tablet:-top-7 tablet:size-14 absolute -top-5 size-10" />
        <h1 className="type-h1 text-fg tablet:mb-4 break-words">{item ? t('form.editing', { title: item.title }) : t('form.new')}</h1>
        <Labelled id={`${id}-title`} label={t('form.title')} hint={t('form.titleHint')} error={errors.title?.message}>
          <input
            id={`${id}-title`}
            maxLength={LONGEST.title}
            autoComplete="off"
            aria-invalid={!!errors.title}
            aria-describedby={`${id}-title-hint ${id}-title-error`}
            className={cn(FIELD, 'own-direction h-12', errors.title && FIELD_WRONG)}
            {...register('title', { validate: filled })}
          />
        </Labelled>
        <Labelled id={`${id}-category`} label={t('form.category')} hint={t('form.categoryHint')}>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Choice
                id={`${id}-category`}
                hintId={`${id}-category-hint`}
                options={categories}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Labelled>
        <Conditional.If condition={!!item && canMove}>
          <Labelled id={`${id}-status`} label={t('form.status')} hint={t('form.statusHint')}>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Choice id={`${id}-status`} hintId={`${id}-status-hint`} options={statuses} value={field.value} onChange={field.onChange} />
              )}
            />
          </Labelled>
        </Conditional.If>
        <Labelled id={`${id}-detail`} label={t('form.detail')} hint={t('form.detailHint')} error={errors.detail?.message}>
          <textarea
            id={`${id}-detail`}
            maxLength={LONGEST.detail}
            aria-invalid={!!errors.detail}
            aria-describedby={`${id}-detail-hint ${id}-detail-error`}
            className={cn(FIELD, 'own-direction tablet:h-24 h-30 resize-none py-4', errors.detail && FIELD_WRONG)}
            {...register('detail', { validate: filled })}
          />
        </Labelled>
        <div className="tablet:mt-2 tablet:flex-row-reverse mt-4 flex flex-col gap-4">
          <button type="submit" className={actionButton()}>
            {t(item ? 'form.save' : 'form.add')}
          </button>
          <button type="button" onClick={goBack} className={actionButton({ look: 'navy' })}>
            {t('form.cancel')}
          </button>
          <Conditional.If condition={!!onDelete}>
            <button
              type="button"
              onClick={() => setIsDeleting(true)}
              className={actionButton({ look: 'danger', className: 'tablet:me-auto' })}
            >
              {t('form.delete')}
            </button>
          </Conditional.If>
        </div>
      </form>
      <DeletePanel
        title={t('delete.title', { name: item?.title })}
        text={t('delete.request')}
        open={isDeleting}
        onOpenChange={setIsDeleting}
        onConfirm={() => onDelete?.()}
      />
    </div>
  );
};
