# Feedback

A feedback board: a Frontend Mentor challenge, built full-stack. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** the Figma file in the parent's `designs/feedback`. Never copy it into this repository. Its tokens are in `src/app-config/feedback.css`: `type-*` for text, which also handles Arabic and the phone's sizes
- **A work tool:** no entrance or scroll animation. Only what answers a press moves
- **Changes:** everything that can happen is a `BoardChange`. `applyChange` works out the result in the browser, the `feedback` functions in the database. Change both together
- **Which board:** `useBoardStore` picks the one behind the link, the account's own, or the visitor's demo. Pages build their links with `useBoardPath`
- **Doing something** always goes through `useSendChange`, which asks for an account on a shared board
- **Limits** are in `src/lib/constants/feedback.ts` and in the migration's checks. Change both together
- **People:** no pictures of women, by the owner's wish. The sample's names and faces were changed for it
- **Database:** the `feedback` schema of the shared `portfolio` project. Migrations go through that project's own history, with names starting `feedback_`
