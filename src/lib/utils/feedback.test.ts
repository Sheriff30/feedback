import { describe, expect, it } from 'vite-plus/test';

import { SAMPLE_BOARD, SAMPLE_PERSON } from '@constants';

import { applyChange, personOf, sortFeedback, threadsOf, usernameOf } from './feedback';

const item = (board: typeof SAMPLE_BOARD, id: string) => board.items.find((entry) => entry.id === id);

describe('applyChange', () => {
  it('counts a person’s vote once, and takes it back', () => {
    const voted = applyChange(SAMPLE_BOARD, { type: 'vote', id: 'dark-theme', isVoted: true });
    const twice = applyChange(voted, { type: 'vote', id: 'dark-theme', isVoted: true });
    expect(item(twice, 'dark-theme')?.votes).toBe(100);
    expect(item(applyChange(twice, { type: 'vote', id: 'dark-theme', isVoted: false }), 'dark-theme')?.votes).toBe(99);
  });

  it('adds new feedback as a suggestion, whatever it asks for', () => {
    const draft = { id: 'new', title: 'Offline', category: 'feature', status: 'live', detail: 'Please' } as const;
    expect(item(applyChange(SAMPLE_BOARD, { type: 'save', draft }), 'new')).toMatchObject({ status: 'suggestion', votes: 0, isMine: true });
  });

  it('changes the words and keeps the votes and comments', () => {
    const draft = { id: 'dark-theme', title: 'Dark', category: 'ui', status: 'planned', detail: 'Night' } as const;
    const changed = item(applyChange(SAMPLE_BOARD, { type: 'save', draft }), 'dark-theme');
    expect(changed).toMatchObject({ title: 'Dark', status: 'planned', votes: 99 });
    expect(changed?.comments).toHaveLength(4);
  });

  it('puts a reply to a reply in the same thread, and says who it answers', () => {
    const reply = item(SAMPLE_BOARD, 'dark-theme')?.comments.find(({ parentId }) => parentId);
    const changed = applyChange(SAMPLE_BOARD, {
      type: 'comment',
      id: 'dark-theme',
      commentId: 'mine',
      answers: reply?.id ?? null,
      body: 'Thanks',
      person: SAMPLE_PERSON,
    });
    const mine = item(changed, 'dark-theme')?.comments.at(-1);
    expect(mine).toMatchObject({ parentId: reply?.parentId, replyingTo: reply?.username, isMine: true });
  });

  it('takes the replies with a comment', () => {
    const [, thread] = threadsOf(item(SAMPLE_BOARD, 'dark-theme')?.comments ?? []);
    const changed = applyChange(SAMPLE_BOARD, { type: 'deleteComment', id: 'dark-theme', commentId: thread?.comment.id ?? '' });
    expect(thread?.replies).toHaveLength(2);
    expect(item(changed, 'dark-theme')?.comments).toHaveLength(1);
  });
});

describe('sortFeedback', () => {
  it('sorts by votes and by comments, both ways', () => {
    const suggestions = SAMPLE_BOARD.items.filter(({ status }) => status === 'suggestion');
    expect(sortFeedback(suggestions, 'mostVotes')[0]?.id).toBe('add-tags');
    expect(sortFeedback(suggestions, 'leastVotes')[0]?.id).toBe('preview-images');
    expect(sortFeedback(suggestions, 'mostComments')[0]?.id).toBe('dark-theme');
    expect(sortFeedback(suggestions, 'leastComments')[0]?.id).toBe('preview-images');
  });
});

describe('usernameOf', () => {
  it('comes from the name in any alphabet, and is never empty', () => {
    expect(usernameOf('Omar El-Sayed')).toBe('omarelsayed');
    expect(usernameOf('عمر السيد')).toBe('عمرالسيد');
    expect(personOf(' ')).toEqual({ name: 'Member', username: 'member', avatar: null });
  });
});
