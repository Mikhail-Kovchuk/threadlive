# threadlive-react

**Threadlive — live chat in Telegram threads.** The widget for your website.
Your support team answers each conversation in its own topic of a Telegram
forum group; the backend side is
[`threadlive/threadlive-laravel`](https://github.com/Mikhail-Kovchuk/threadlive-laravel).

Requirements: React 18 or 19. Works with server rendering (Next.js pages and
app router): the widget renders nothing on the server and mounts in the
browser.

## Use

```bash
npm i threadlive-react
```

```tsx
import 'threadlive-react/styles.css';
import { Threadlive } from 'threadlive-react';

<Threadlive
  apiUrl="https://api.example.com/threadlive"
  getAuthHeaders={async () => ({ Authorization: `Bearer ${token}` })}
/>
```

Hours, topics, quick answers (FAQ), the header's link out, translation and
attachments come from the backend; nothing to release on the frontend when
they change.

## Make it yours

The look and the words belong to your site:

```tsx
<Threadlive
  apiUrl={apiUrl}
  logo={<img src="/logo.svg" alt="" />}
  texts={{ title: 'Acme Support', replyTime: 'usually replies in 5 min', launcher: 'Ask us' }}
  theme={{ accent: '#0066FF', headerBg: '#011936', fontFamily: 'var(--font-geist)', offsetY: '80px' }}
  position="right"
/>
```

The widget speaks the visitor's language: en, uk, ru, es, pt, de, fr and pl
are built in (`TRANSLATIONS`), English for the rest, and the backend decides
(`config/threadlive.php` → `language`: the browser's, or always one). Texts
you pass in `texts` replace the built-in ones in every language.
Every class starts with `tl-` and every colour is a `--tl-*` variable, so
plain CSS on your site reaches anything else.

### The launcher

| | |
|---|---|
| `launcher="pill"` (default) | icon and `texts.launcher`; round on phones |
| `launcher="icon"` | round, icon only, on every screen |
| `launcherIcon={<svg … />}` | your icon instead of the chat bubble |
| `launcher="none"` | no button: use your own, anywhere |

With your own button:

```tsx
const chat = useRef<ThreadliveHandle>(null);
const [unread, setUnread] = useState(0);

<button onClick={() => chat.current?.open()}>Support {unread > 0 && `(${unread})`}</button>
<Threadlive ref={chat} apiUrl={apiUrl} launcher="none" onUnreadChange={setUnread} />
```

### Replies in the background

A reply the visitor cannot see puts "(1)" in the tab's title while the tab is
hidden and plays a soft chime (synthesised, no file). While the visitor waits
for an answer the widget keeps checking in a hidden tab, until they have been
away for `poll_ms.idle_after`. Turn either off:

```tsx
<Threadlive apiUrl={apiUrl} notify={{ sound: false }} />
```

### The AI assistant

With the backend's assistant on, its replies come with their own avatar (a
spark on your accent colour fading to violet) and an "AI" badge, three dots
while it writes, and a "Talk to a person" button that hands the conversation
to your managers. Your own avatar for it, or other colours:

```tsx
<Threadlive apiUrl={apiUrl} assistantAvatar={<img src="/assistant.png" alt="" />} />
```

```css
.tl-root { --tl-ai-from: #0e9f6e; --tl-ai-to: #0b6f75; }
```

### Several websites, one backend

When the backend serves several websites' chats (its config `channels`),
name this site's: `<Threadlive apiUrl="…" channel="partners" />`. Its
messages go to that channel's support group, with that channel's settings.
Without `channel`, the backend's default one.

### Rating

Once a conversation someone answered is closed, a card under it asks
👍 / 👎 and then for a comment (the backend's `rating`, on by default);
your managers see it in the topic and in the weekly report. Nothing to set
up here; a custom transport takes part by implementing `rate()`.

### Spam protection

With Cloudflare Turnstile keys set on the backend (`THREADLIVE_TURNSTILE_SITE_KEY`,
`THREADLIVE_TURNSTILE_SECRET`), a guest's first message carries a Turnstile
check. The widget loads Cloudflare's script only then, and the check stays
invisible unless Cloudflare wants a click. A Content-Security-Policy on your
site must allow `https://challenges.cloudflare.com` in `script-src` and
`frame-src`.

## License

[MIT](LICENSE)
