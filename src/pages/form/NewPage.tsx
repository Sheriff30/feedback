import { useEffect, useRef } from 'react';

import type { FeedbackDraft } from '@app-types';

import { useKitNavigate } from '@contexts';

import { BoardGate, FeedbackForm, useAccountNeeded, useBoardPath, useSendChange } from '@views/feedback';

export default function NewPage() {
  const path = useBoardPath();
  const navigate = useKitNavigate();
  const send = useSendChange();
  const needsAccount = useAccountNeeded();

  // A visitor to a shared board signs up before typing, not after.
  const ask = useRef(needsAccount);
  useEffect(() => {
    ask.current();
  }, []);

  const handleSave = (draft: FeedbackDraft) => {
    if (send({ type: 'save', draft })) navigate(path.home, { replace: true });
  };

  return <BoardGate>{() => <FeedbackForm backHref={path.home} onSave={handleSave} />}</BoardGate>;
}
