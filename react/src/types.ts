import type { ReactNode } from 'react';

// --- What the API returns ----------------------------------------------------

/**
 * `context`: a card about what the conversation is about from here on, e.g.
 * "About invoice INV-1042" — written by the backend (ChatHost::contextLine)
 * from the page the visitor wrote on.
 */
export type MessageDirection = 'visitor' | 'agent' | 'system' | 'context';

/** A file on a message, behind a signed link. */
export interface ChatAttachment {
  id: string;
  name: string;
  mime: string;
  /** Bytes. */
  size: number;
  kind: 'image' | 'file';
  url: string;
}

/** A message as the backend returns it. Internal notes never reach the widget. */
export interface ChatMessage {
  id: number;
  direction: MessageDirection;
  body: string;
  /** ISO 8601. */
  created_at: string;
  /** The agent's name when the backend shows agent names, null otherwise. */
  author?: string | null;
  /** Echoed back for the visitor's own messages, so a retry is recognised. */
  client_msg_id?: string | null;
  attachments?: ChatAttachment[];
  /** Written by the AI assistant (`author` is its name): the widget marks it "AI". */
  ai?: boolean;
}

export interface AttachmentRules {
  enabled: boolean;
  /** Per file, in KB. */
  max_kb: number;
  /** Per message. */
  max_files: number;
  /** MIME types (or .ext) the file picker offers. */
  accept: string[];
}

export type ConversationStatus = 'waiting' | 'answered' | 'closed';

export interface ConversationState {
  status: ConversationStatus;
  /** Agent messages the visitor has not seen. */
  unread: number;
  /** Where offline replies also go, once the visitor has left it. */
  email?: string | null;
  /**
   * Live: not closed and recently active, so a reply may still come. Only a
   * live conversation is polled while the panel is closed.
   */
  active: boolean;
  /**
   * Who answers: 'ai' — the AI assistant (the widget offers "Talk to a
   * person"), 'human' — the managers. Missing from older backends: 'human'.
   */
  handler?: 'ai' | 'human';
  /** The assistant is writing its answer. */
  assistant_typing?: boolean;
  /**
   * The visitor's rating of the closed conversation: null (or missing) when
   * none is asked — not closed, nobody answered, or the backend's
   * config rating is off; `value` null while asked and not given.
   */
  rating?: ConversationRating | null;
}

export type RatingValue = 'good' | 'bad';

export interface ConversationRating {
  value: RatingValue | null;
  comment: string | null;
}

export interface SupportHours {
  /** "09:00" */
  from: string;
  /** "23:00" */
  to: string;
  /** IANA zone the hours are in, e.g. "Europe/Nicosia". */
  tz: string;
}

/** A quick answer, opened on the first screen without writing to anyone. */
export interface FaqEntry {
  id: string;
  question: string;
  /** Plain text; line breaks are kept. */
  answer: string;
}

/** GET /bootstrap: everything the widget needs before it shows anything. */
export interface Bootstrap {
  /** False hides the widget entirely. */
  enabled: boolean;
  /** Within support hours. */
  online: boolean;
  hours: SupportHours;
  /** False for a guest when the backend does not take messages from guests. */
  can_write: boolean;
  /**
   * open: panel open. closed: panel closed, live conversation only. idle:
   * panel open but the visitor idle. idle_after: no input for this long is
   * idle — and stops polling altogether while the panel is closed.
   */
  poll_ms: { open: number; closed: number; idle: number; idle_after: number };
  /** Buttons on the first screen (config threadlive.topics); the `topics` prop overrides them. */
  topics: string[];
  /**
   * The visitor's languages, best first, then the backend's default (config
   * threadlive.language): the widget speaks the first it has texts for.
   */
  languages?: string[];
  /** Quick answers on the first screen, in the visitor's language; the `faq` prop overrides them. */
  faq?: FaqEntry[];
  max_message_length: number;
  /** The header's "go elsewhere" button (config threadlive.fallback); null for none. */
  fallback: { url: string; label: string | null } | null;
  attachments: AttachmentRules;
  /** Shown as "Maria · Support", or alone when agent names are hidden. */
  agent_display_name: string;
  /**
   * Cloudflare Turnstile's site key when the first message needs its check
   * (a guest with no conversation, and the backend has Turnstile on); null
   * otherwise.
   */
  turnstile_site_key?: string | null;
  /** This visitor's conversation, if there is one. */
  conversation: ConversationState | null;
}

/** Where the visitor wrote from; the backend's ChatHost turns it into card lines. */
export interface SendContext {
  url: string;
  title: string;
  /** What the page's `getContext` returned, e.g. `{ invoice: 'INV-1042' }`. */
  attributes: Record<string, unknown>;
  /** Ids of the quick answers the visitor opened: the managers see them on the card. */
  faq?: string[];
}

export interface SendInput {
  body: string;
  /** Generated by the widget; the backend stores a retried send only once. */
  client_msg_id: string;
  context?: SendContext;
  /** Sent as multipart when there are any. */
  files?: File[];
  /** Cloudflare Turnstile's answer, with a guest's first message. */
  turnstile_token?: string;
}

export interface SendResult {
  message: ChatMessage;
  /**
   * The context card this send created, if any. It is stored before the
   * message (a lower id), so polling for what came after the message would
   * never return it.
   */
  context?: ChatMessage | null;
  conversation: ConversationState;
}

export interface MessagesResult {
  messages: ChatMessage[];
  /** Null when this visitor has no conversation (any more). */
  conversation: ConversationState | null;
}

/**
 * How the widget talks to the backend. `apiUrl` gets the HTTP one; pass your
 * own as `transport` to proxy, record, or preview without a backend
 * (`createDemoTransport()`).
 */
export interface ThreadliveTransport {
  bootstrap(): Promise<Bootstrap>;
  /** Messages after `after` (an id), or the whole history for null. */
  messages(after: number | null): Promise<MessagesResult>;
  send(input: SendInput): Promise<SendResult>;
  markRead(messageId: number): Promise<void>;
  saveEmail(email: string): Promise<void>;
  /**
   * "Talk to a person": the AI assistant's conversation goes to the managers.
   * Optional — a transport without it shows no such button.
   */
  handoff?(): Promise<ConversationState>;
  /**
   * 👍 / 👎 for the closed conversation, then the same with a comment.
   * Optional — a transport without it asks for no rating.
   */
  rate?(rating: RatingValue, comment?: string): Promise<ConversationState>;
}

// --- Props --------------------------------------------------------------------

interface CommonProps {
  /** Overrides of the theme's CSS variables. */
  theme?: ThreadliveTheme;
  /**
   * Any of the widget's copy, in every language; the rest comes in the
   * visitor's language (en, uk, ru, es, pt, de, fr, pl built in; English for
   * others) as the backend's config threadlive.language decides.
   */
  texts?: Partial<ThreadliveTexts>;
  /** Corner of the screen. Default right. */
  position?: 'right' | 'left';
  /** Shown in the header's round badge; the title's initial otherwise. */
  logo?: ReactNode;
  /**
   * The AI assistant's avatar, e.g. `<img src="/bot.png" alt="" />`: it
   * fills the circle. Default: a spark on the accent colour fading to violet
   * (`--tl-ai-from`, `--tl-ai-to`).
   */
  assistantAvatar?: ReactNode;
  /**
   * The button that opens the chat:
   * 'pill' (default) — icon and `texts.launcher`, round on phones;
   * 'icon' — round, icon only, everywhere;
   * 'none' — no button: put your own anywhere, open the chat with
   * `ref.current.open()`, and show the unread count from `onUnreadChange`.
   */
  launcher?: 'pill' | 'icon' | 'none';
  /** Your own icon in the launcher, instead of the chat bubble. */
  launcherIcon?: ReactNode;
  /**
   * When a reply arrives the visitor cannot see: "(1)" in the tab's title
   * while the tab is hidden, and a soft chime. Both on by default.
   */
  notify?: { title?: boolean; sound?: boolean };
  /** Agent names for the avatars on the first screen. */
  agents?: string[];
  /**
   * Buttons on the first screen; pressing one sends it as the first message.
   * Usually set on the server (config threadlive.topics) so that changing
   * them needs no frontend release; this overrides that list.
   */
  topics?: string[];
  /**
   * Quick answers on the first screen. Usually loaded on the server (a
   * faq.json sent in the support group with /faq); this overrides that list.
   */
  faq?: FaqEntry[];
  /**
   * The header's link out of the widget, e.g. your Telegram support account.
   * Usually set on the server (config threadlive.fallback); this overrides it.
   */
  fallbackUrl?: string;
  /** Attributes of the page sent with each message, e.g. the code of the record on it. */
  getContext?: () => Record<string, unknown>;
  /** Called whenever the number of unread replies changes. */
  onUnreadChange?: (count: number) => void;
  /** Renders nothing while true, e.g. on pages where the chat does not belong. */
  hidden?: boolean;
}

interface HttpProps {
  /**
   * Where the Laravel package's routes are: your API origin plus the route
   * prefix, e.g. `https://api.example.com/threadlive`.
   */
  apiUrl: string;
  /** Headers for every request — where your own auth goes, e.g. a JWT. */
  getAuthHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
  /**
   * Which of the backend's chats this is, when one backend serves several
   * websites (config threadlive.channels): its support group, its settings.
   * Left out: the backend's default one.
   */
  channel?: string;
  transport?: never;
}

interface TransportProps {
  transport: ThreadliveTransport;
  apiUrl?: never;
  getAuthHeaders?: never;
  channel?: never;
}

export type ThreadliveProps = CommonProps & (HttpProps | TransportProps);

/** What a ref to <Threadlive> can do. */
export interface ThreadliveHandle {
  open(): void;
  close(): void;
}

/**
 * Each value becomes a CSS variable on the widget's root element. Anything
 * left out keeps the default from `threadlive-react/styles.css`.
 */
export interface ThreadliveTheme {
  /** `--tl-accent`: buttons, the launcher, the visitor's messages. */
  accent?: string;
  /** `--tl-header-bg`: the panel's header. */
  headerBg?: string;
  /**
   * `--tl-font`. The widget loads no fonts of its own; pass the page's, e.g.
   * `var(--font-geist)` with `next/font`.
   */
  fontFamily?: string;
  /** `--tl-radius`: the panel's corners, e.g. `20px`. */
  radius?: string;
  /** `--tl-offset-x`: distance from the side of the screen, e.g. `24px`. */
  offsetX?: string;
  /** `--tl-offset-y`: distance from the bottom, e.g. `24px` — raise it to clear a cookie bar. */
  offsetY?: string;
}

/**
 * All of the widget's copy. `{name}` placeholders are filled in by the
 * widget; keep them when translating.
 */
export interface ThreadliveTexts {
  launcher: string;
  open: string;
  /** {count} */
  openWithUnread: string;
  close: string;
  minimise: string;
  title: string;
  online: string;
  /** Shown after "Online ·" when not empty, e.g. "usually replies in 5 min". */
  replyTime: string;
  /** {time} */
  away: string;
  continueElsewhere: string;
  /** Line breaks are kept. */
  greeting: string;
  intro: string;
  /** {from} {to} */
  hours: string;
  topicsTitle: string;
  /** Above the quick answers. */
  faqTitle: string;
  /** Under an opened answer: to the message field. */
  faqWriteToUs: string;
  messages: string;
  you: string;
  yourMessage: string;
  placeholder: string;
  cannotWrite: string;
  send: string;
  sending: string;
  delivered: string;
  notSent: string;
  retry: string;
  today: string;
  yesterday: string;
  closedNote: string;
  offlineTitle: string;
  /** {from} {to} {tz} */
  offlineBody: string;
  emailLabel: string;
  emailPlaceholder: string;
  notifyMe: string;
  /** {email} */
  emailSaved: string;
  emailFailed: string;
  reconnecting: string;
  loadFailed: string;
  tryAgain: string;
  loading: string;
  dismissPreview: string;
  attach: string;
  /** {name} */
  removeFile: string;
  /** {name} {max} (MB) */
  fileTooBig: string;
  /** {name} */
  fileType: string;
  /** {max} */
  tooManyFiles: string;
  dropFiles: string;
  /** Shown for a reply that is only a file, e.g. in the preview. */
  aFile: string;
  /** The header button back to the first screen. */
  home: string;
  continueConversation: string;
  /** Under a long message, shown collapsed. */
  showMore: string;
  showLess: string;
  /** Next to the AI assistant's name on its replies. */
  aiBadge: string;
  /** While the AI assistant writes. */
  aiTyping: string;
  /** Under the AI assistant's replies: the managers take over. */
  talkToPerson: string;
  /** Under a closed conversation: 👍 / 👎. */
  rateTitle: string;
  rateGood: string;
  rateBad: string;
  /** After a thumb: an optional comment. */
  rateCommentPlaceholder: string;
  rateSend: string;
  rateThanks: string;
}
