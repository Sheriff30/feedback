# Feedback

Ask people what to build next: a board of ideas they vote on and talk about, and a roadmap that shows what became of them. In English and Arabic.

**Live:** https://feedback-sooty-eight.vercel.app

## What it does

- **Try it without an account:** a visitor gets a sample board, kept in their own browser
- **An account** gets its own board with a link to share. Anyone can read it; people with an account vote, comment and suggest
- **Votes:** one each, given and taken back with a press
- **Threads:** comments with replies, up to 250 characters
- **Roadmap:** the board's owner moves an idea from planned to in progress to live
- **Find things:** by category, by votes or by comments, and the list is as you left it when you come back
- **Every change shows at once,** and is taken back if it can't be saved

## How it is built

- React 19, TypeScript, Vite+, Tailwind CSS 4, TanStack Query, React Hook Form
- Supabase: Postgres, Auth. A visitor trying the demo never downloads it
- Nobody reaches the tables. Postgres functions say who may see and do what: only the owner moves an idea, only its author or the owner changes it
- Limits against flooding, and a commenter's email is never shown to anyone
- Works from right to left and left to right, with a keyboard and a screen reader

## Run it

```bash
pnpm install
cp .env.example .env   # your own Supabase URL and publishable key
pnpm dev
```

Apply `supabase/migrations` to a Supabase project and expose the `feedback` schema in its API settings.

The design is a [Frontend Mentor](https://www.frontendmentor.io) challenge. Accounts, shared boards and the code are mine.
