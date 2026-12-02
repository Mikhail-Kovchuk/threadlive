# Commands

Everything you run on Threadlive, in one place. Add new ones here as they
appear.

## In an application that uses the package

| Command | What it does |
|---|---|
| `composer require threadlive/threadlive-laravel` | Add the backend package |
| `php artisan threadlive:install` | Publish the config, the migration and `app/Threadlive/ChatHost.php`; add the `.env` keys (with a webhook secret); warn about CORS and a `sync` queue. `--force` starts the config over (keeps a `.bak`) and overwrites ChatHost. `--no-migrate` skips the migration |
| `php artisan threadlive:config` | Create `config/threadlive.php`, or — after a package update — add the settings it brought, keeping your values. `--force` starts over (keeps `config/threadlive.php.bak`) |
| `php artisan threadlive:make-command Invoice` | Create `app/Threadlive/Commands/InvoiceCommand.php` (`/invoice` for managers) and list it in the config |
| `php artisan threadlive:setup` | Check the bot, the group (Topics, admin rights), the HTTPS address; set the webhook; put the commands in the group's "/" menu; post the dashboard |
| `php artisan threadlive:setup --local` | The same without a webhook, for a machine with no public HTTPS — then run `threadlive:listen` |
| `php artisan threadlive:listen` | Take Telegram updates by polling (local development). `--drop-webhook` removes a webhook first — never on a production bot. `--once` for one round |
| `php artisan threadlive:status` | The webhook as Telegram sees it (last error, pending updates), conversation counts, messages not delivered |
| `php artisan threadlive:retry-failed` | Send again the visitor messages delivery gave up on (the dashboard's "⚠️ Not delivered"). `--conversation=12` for one |
| `php artisan threadlive:test` | Open a test topic in the group, post in it, close it |
| `php artisan threadlive:faq import faq.json` | Replace the widget's quick answers (checked whole; with a mistake nothing changes). Translates what is missing when `faq.translate` is on |
| `php artisan threadlive:faq export [faq.json]` | Print (or write) the current FAQ |
| `php artisan threadlive:make-prompt` | Create the AI assistant's prompt in the app (`app/Threadlive/AssistantPrompt.php`, or the class `assistant.prompt` names) from the package's; it replaces the package's whole as soon as it exists |
| `php artisan threadlive:assistant show` | Print the prompt as the AI gets it now (which class, with the facts filled in). `--conversation=12` for a real one |
| `php artisan threadlive:assistant ask "When are you open?"` | Ask the AI once from the terminal: answer or handoff, the reply, the reason and summary for the managers, how long it took. Needs `THREADLIVE_GEMINI_KEY` |
| `php artisan threadlive:report` | Post the report of the last 7 days in General: new/closed conversations, the assistant (alone / passed on), no reply at all, the median wait for a manager's first reply, who answered, ratings with the latest 👎 comments. Scheduled weekly by the package (`report`: `weekly`, `day`, `at` — Monday 09:00 in the support hours' zone). `--days=30` for another period, `--print` to show it here instead |
| `php artisan threadlive:maintain` | Auto-close, delete old topics, "⏰ waiting" alerts, e-mail unread replies, dashboard. Scheduled every 5 min by the package |
| `… --channel=partners` | Channels (config `channels`, since 0.4.0): `setup`, `status`, `test`, `maintain`, `prune` go through every channel's group, or only this one with `--channel`; `report`, `faq`, `assistant` take the default channel unless given `--channel` (`assistant --conversation=12` takes that conversation's). `listen` polls every bot of the channels. The schedule posts each channel's weekly report in its own group |
| `php artisan vendor:publish --tag=threadlive-views` | Copy the offline e-mail's views to `resources/views/vendor/threadlive` to reword or restyle it (its strings also go through `__()`, so `lang/{locale}.json` translates them) |
| `php artisan threadlive:prune` | Delete conversations past `retention_days` with their files and topics. Scheduled daily |
| `php artisan queue:work` | Needed: messages go to Telegram from the queue |
| `php artisan schedule:run` (cron, every minute) | Needed: runs maintain and prune |
| `npm i threadlive-react` | Add the widget |

## In the support group (Telegram)

| Command | What it does |
|---|---|
| ⚙️ Actions (button on the visitor card) | Opens buttons in place: 🌐 translation per language / 🚫 Off, 🤖 AI answers / 🙋 Managers answer (with the assistant on), one button per command (asks for its argument), ← Back |
| `/ai on` · `/ai off` · `/ai` | In a topic: the AI assistant answers this conversation (at once, if the visitor wrote last) · the managers do · the other way round. Any reply of a manager in the topic, or 🙋 Take, takes it from the assistant too |
| `/settings` | The only entry of the "/" menu by default. The settings live in the closed "⚙️ Settings" topic (made by `threadlive:setup`, panel pinned; admins write there): `/settings` there posts the panel afresh, elsewhere it answers with a button to the topic. The panel: 📚 FAQ (the current `faq.json`, or how to load one) · 🏢 Company (the AI assistant's company text) · 🕘 Hours (support hours, e.g. `09:00-18:00 Europe/Kyiv` or `24/7`) · 🤖 Assistant (▶️ on / ⏸ off, 🕐 always / 🌙 only outside the hours — the post changes in place) · 👥 Mentions (who is called by name: `@maria @oleh`, or `none`) · 📊 Report (the last 7 days, posted there). Anyone sees them; only the group's admins change them (✏️ Change → write the new value there; ↩️ The config's). Kept in `storage/app/threadlive/settings.json`, over `assistant.about` / `hours` / `assistant.enabled`, `assistant.first` / `mention`. The "/" list: `command_menu` (null: every command) |
| Buttons under the message field | In a conversation's topic: `/menu` · `/close` · `/ai` · `/translate` — one tap = the command there. General: none unless `keyboard.general` lists some. Set in `config/threadlive.php` → `keyboard` (`general`, `topic`, `enabled`) |
| `/menu` | In a topic: the same buttons posted at the bottom (with 🙋 Take / ✅ Close); the `/menu` message and the previous panel are removed |
| `/close` | In a conversation's topic: close it (the visitor sees "Conversation closed") |
| `/translate` | In a topic: translation on for this conversation — visitor messages arrive with a translation into the default language, replies go out in the visitor's language. Again: off |
| `/translate ru` | The same into another language from `translation.languages` |
| `/translate off` | Translation off for this conversation |
| `/faq` | Anywhere: the bot sends the current `faq.json` (the widget's quick answers) |
| `faq.json` sent with the caption `/faq` | Replaces the FAQ; the bot answers ✅ with a count, or ❌ with what is wrong (then nothing changes) |
| `/find 12` · `/find anna@example.com` · `/find refund` | Anywhere: conversations by number, e-mail, name or words from the messages — newest 10, each linked to its topic |
| `// text` | An internal note: stays in the topic, never reaches the visitor |
| `/<your command> <argument>` | The app's own commands (`config('threadlive.commands')`), e.g. `/invoice INV-1042`; without an argument the bot asks for it |

The "/" menu of the group is set by `php artisan threadlive:setup` — run it
again after changing the commands or the translation setup.

## Developing the packages

### `laravel/`

```bash
cd laravel
composer update                       # Laravel 13 + Testbench 11 by default
vendor/bin/pest                       # tests
vendor/bin/phpstan analyse --memory-limit=1G
vendor/bin/pint                       # fix style (pint --test to check)

# Laravel 12, and the oldest versions composer.json allows (as CI does)
composer update --with "orchestra/testbench:10.*"
composer update --with "orchestra/testbench:10.*" --prefer-lowest --prefer-stable
composer update                       # back to the newest
```

On Windows write `10.*`, not `^10.0`: cmd removes the `^`.

### `react/`

```bash
cd react
npm ci
npm test                              # Vitest (through scripts/vitest.mjs)
npm run typecheck
npm run build                         # dist/ + styles.css

# React 18, as CI does
npm install --no-save react@18 react-dom@18 @types/react@18 @types/react-dom@18
npm run typecheck && npm test
npm install                           # back to React 19
```

### Release

```bash
git tag v0.1.0 && git push origin v0.1.0
```

`.github/workflows/release.yml` splits `laravel/` into the
`threadlive-laravel` mirror (needs the `THREADLIVE_LARAVEL_TOKEN` secret) and
publishes `react/` to npm with trusted publishing. Before tagging: a
`CHANGELOG.md` entry in both `laravel/` and `react/`.

The very first npm version was published by hand, before its tag (trusted
publishing can only be set up on a package that exists):

```bash
cd react
npm version 0.1.0 --no-git-tag-version   # the tag's version; prepare builds dist/
npm publish
git checkout package.json package-lock.json
```

then on npmjs.com → threadlive-react → Settings → Trusted publishing:
GitHub Actions, `Mikhail-Kovchuk/threadlive`, workflow `release.yml`.

## Local testbeds

Next to this repo: `../threadlive-testbed` (Laravel, :8020) and
`../threadlive-ui-testbed` (Next.js, :3020).

```bash
# Laravel testbed
cd ../threadlive-testbed
composer reinstall threadlive/threadlive-laravel   # copy the package again after changing it
php artisan threadlive:setup --local               # once, and after changing commands
composer dev                                        # server :8020 + queue + scheduler + threadlive:listen

# UI testbed
cd ../threadlive/react && npm run build            # or: npx tsc -p tsconfig.build.json --watch
cd ../../threadlive-ui-testbed
npm run dev                                         # http://localhost:3020
# .env.local: NEXT_PUBLIC_THREADLIVE_API_URL=http://127.0.0.1:8020/threadlive
# (remove it for the in-memory demo backend; /?offline=1 shows outside hours)
```

After `composer reinstall`, restart `composer dev` (listen and the queue
worker keep the old code).

Since v0.1.0 the package's first migration is released and never edited: a
schema change is a new migration (published by `threadlive:install`, and
announced in the CHANGELOG). To rebuild the testbed's database from
scratch: stop `composer dev` first (a running server writes to the same
SQLite file), then `php artisan migrate:fresh` and
`php artisan threadlive:setup --local`. If `npm run build` fails with
"Duplicate identifier 'PagesPageConfig'", delete `.next`.
