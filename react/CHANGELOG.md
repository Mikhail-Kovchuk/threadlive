# Changelog

All notable changes to `threadlive-react`. The backend,
`threadlive/threadlive-laravel`, is released with the same version numbers;
use the two at the same version.

## 0.4.0 — 2026-12-02

- **`channel` prop**, for a backend that serves several websites' chats
  (its config `channels`): `<Threadlive apiUrl="…" channel="partners" />`
  writes to that channel's support group, with its settings. Sent as
  `X-Threadlive-Channel` (allowed by the default CORS config of Laravel);
  a guest's token is kept per channel. Left out: the backend's default
  channel, as before. `createHttpTransport({ channel })` takes it too.

## 0.3.0 — 2026-11-27

- **Rating a closed conversation.** When the backend asks for one
  (`conversation.rating`), a card under the closed conversation offers
  👍 / 👎, then an optional comment, then thanks; the thumb can change until
  the comment is sent. New optional `ThreadliveTransport.rate()` (the HTTP
  transport posts `/rating`; without it, no card), types
  `ConversationRating` and `RatingValue`, texts `rateTitle`, `rateGood`,
  `rateBad`, `rateCommentPlaceholder`, `rateSend`, `rateThanks` in all
  eight languages. The demo transport closes the conversation after a
  reply with `closeAfterMs`.
- **Fix:** `import 'threadlive-react/styles.css'` type-checks under
  `noUncheckedSideEffectImports` (on by default from TypeScript 6, and in
  editors that ship it): the package now has a declaration for it, so an
  app needs no `declare module` of its own.

## 0.2.1 — 2026-11-26

- The widget of 0.2.0, released with the backend's 0.2.1: 0.2.0 did not
  reach npm.

## 0.2.0 — 2026-11-26

- **The AI assistant:** its own avatar — a spark on the accent colour
  fading to violet (`--tl-ai-from`, `--tl-ai-to`), or your image with the
  `assistantAvatar` prop — never a person's initial; its replies carry an "AI" badge (`message.ai`),
  three dots show while it writes (`conversation.assistant_typing`), and
  "Talk to a person" under them hands the conversation to the managers
  (`transport.handoff()`, optional — a custom transport without it shows no
  button). `createDemoTransport({ assistant: 'Ava' })` plays it without a
  backend. New texts: `aiBadge`, `aiTyping`, `talkToPerson`, in all eight
  languages.

- **Quick answers on the first screen** (`bootstrap.faq`, or the `faq`
  prop): one opens at a time, without a request; "Still need help? Write to
  us" leads to the message field, and the ids opened go with the messages
  (`context.faq`) so the managers see them.
- **Eight languages built in** — en, uk, ru, es, pt, de, fr, pl
  (`TRANSLATIONS`, `textsFor()`): the widget speaks the first of
  `bootstrap.languages` it has, English otherwise. `texts` still overrides
  any of them. New texts: `faqTitle`, `faqWriteToUs`.

## 0.1.0 — 2026-11-19

First release.

- **The widget:** a launcher fixed in a corner (`pill`, `icon`, or your own
  button with `launcher="none"` and a ref), a panel that is full screen on
  phones, a home screen with topic buttons and "Continue the conversation".
- **Conversation:** optimistic sends with retry, read receipts, unread count
  (`onUnreadChange`), context cards, attachments (picker, paste, drag and
  drop), long messages collapsed behind "Show more", offline hours with an
  e-mail form.
- **Polling that costs little:** only for a conversation that is live, slower
  while the visitor is idle, nothing in a hidden tab unless a reply is
  awaited; backoff after errors. The transport is replaceable
  (`ThreadliveTransport`; `createDemoTransport()` for previews).
- **Background replies:** "(1)" in the tab title and a soft chime
  (`notify`).
- **Turnstile** on a guest's first message when the backend has it on.
- **Yours to style:** `theme` (CSS variables), every text (`texts`), `logo`,
  `launcherIcon`, `position`; `tl-` classes.
- React 18 and 19; server rendering safe (renders nothing on the server).
