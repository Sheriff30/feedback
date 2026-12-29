import type { FC } from 'react';
import { useSearchParams } from 'react-router';

import { Conditional } from '@components/utils';

import type { Board } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { BulbIcon } from '@assets/icons';
import { SORTS } from '@constants';
import { sortFeedback } from '@utils';
import { AddButton, BoardCard, BoardGate, Choice, EmptyBoard, FeedbackCard, FilterCard, PhoneMenu, RoadmapCard } from '@views/feedback';

const Suggestions: FC<{ board: Board }> = ({ board }) => {
  const { t } = useAppTranslation('feedback');
  // Kept in the address, so going back to the list finds it as it was.
  const [search, setSearch] = useSearchParams();
  const category = search.get('category') ?? 'all';
  const sort = SORTS.find((option) => option === search.get('sort')) ?? 'mostVotes';

  const suggestions = board.items.filter(({ status }) => status === 'suggestion');
  const shown = sortFeedback(
    suggestions.filter((item) => category === 'all' || item.category === category),
    sort,
  );
  const sorts = SORTS.map((value) => ({ value, label: t(`sort.${value}`) }));

  const change = (name: string, value: string, usual: string) => {
    const next = new URLSearchParams(search);
    if (value === usual) next.delete(name);
    else next.set(name, value);
    setSearch(next, { replace: true });
  };
  const side = (
    <>
      <FilterCard value={category} onChange={(value) => change('category', value, 'all')} />
      <RoadmapCard items={board.items} />
    </>
  );

  return (
    <div className="desktop:column desktop:grid-cols-page desktop:gap-7.5 desktop:pt-23.5 tablet:pt-14 tablet:pb-32 desktop:grid items-start pb-14">
      <div className="tablet:column tablet:grid tablet:grid-cols-3 tablet:gap-2.5 desktop:flex desktop:w-full desktop:flex-col desktop:gap-6">
        <BoardCard board={board}>
          <PhoneMenu>{side}</PhoneMenu>
        </BoardCard>
        <div className="max-tablet:hidden contents">{side}</div>
      </div>

      <div className="tablet:column tablet:mt-10 desktop:mt-0 desktop:w-full min-w-0">
        <div className="bg-navy tablet:rounded-card tablet:h-18 tablet:ps-6 tablet:pe-3 desktop:pe-4 flex h-14 items-center gap-2 px-6 text-white">
          <h2 className="type-h3 max-tablet:sr-only me-7.5 flex items-center gap-4">
            <BulbIcon aria-hidden />
            {t('suggestions', { count: shown.length })}
          </h2>
          <Choice isInBar label={t('sort.label')} options={sorts} value={sort} onChange={(value) => change('sort', value, 'mostVotes')} />
          <AddButton className="ms-auto" />
        </div>
        <div className="max-tablet:column tablet:mt-6 mt-8">
          <Conditional>
            <Conditional.If condition={shown.length > 0}>
              <ul className="desktop:gap-5 flex flex-col gap-4">
                {shown.map((item) => (
                  <li key={item.id}>
                    <FeedbackCard item={item} />
                  </li>
                ))}
              </ul>
            </Conditional.If>
            <Conditional.Else>
              <EmptyBoard board={board} />
            </Conditional.Else>
          </Conditional>
        </div>
      </div>
    </div>
  );
};

/** The board's first page: what people suggested. */
export default function SuggestionsPage() {
  return <BoardGate>{(board) => <Suggestions board={board} />}</BoardGate>;
}
