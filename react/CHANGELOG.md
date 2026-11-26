# Changelog

All notable changes to `threadlive-react`. The backend,
`threadlive/threadlive-laravel`, is released with the same version numbers;
use the two at the same version.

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
