export const CATEGORIES = ['ui', 'ux', 'enhancement', 'bug', 'feature'] as const;

/** Suggestions are on the first page; the rest are the roadmap's columns. */
export const STATUSES = ['suggestion', 'planned', 'in-progress', 'live'] as const;
export const STAGES = ['planned', 'in-progress', 'live'] as const;

export const SORTS = ['mostVotes', 'leastVotes', 'mostComments', 'leastComments'] as const;

/** What the database accepts, too. */
export const LONGEST = { name: 40, title: 80, detail: 500, comment: 250 } as const;

export const DEMO_STORAGE_KEY = 'feedback-demo';
