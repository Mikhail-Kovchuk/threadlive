import { TRANSLATIONS } from './translations.js';
import type { ThreadliveTexts } from './types.js';

export const DEFAULT_TEXTS: ThreadliveTexts = {
  launcher: 'Chat with us',
  open: 'Open support chat',
  openWithUnread: 'Open support chat, {count} new',
  close: 'Close chat',
  minimise: 'Minimise chat',
  title: 'Support',
  online: 'Online',
  replyTime: '',
  away: 'Away · back at {time}',
  continueElsewhere: 'Continue in Telegram instead',
  greeting: 'Hi there,\nhow can we help?',
  intro: 'Write here — our team answers in this window.',
  hours: 'The support team is here {from}–{to}',
  topicsTitle: 'Start with a topic',
  faqTitle: 'Quick answers',
  faqWriteToUs: 'Still need help? Write to us',
  messages: 'Messages',
  you: 'You',
  yourMessage: 'Your message',
  placeholder: 'Type your message…',
  cannotWrite: 'Sign in to write to us.',
  send: 'Send',
  sending: 'Sending…',
  delivered: 'Delivered',
  notSent: 'Not sent',
  retry: 'Retry',
  today: 'Today',
  yesterday: 'Yesterday',
  closedNote: 'This conversation was closed. Write again any time and we’ll pick it up.',
  offlineTitle: 'We’re offline right now',
  offlineBody:
    'Your message is with the team. Support hours are {from}–{to} ({tz}). Leave your e-mail and we’ll send the reply there too.',
  emailLabel: 'E-mail',
  emailPlaceholder: 'you@company.com',
  notifyMe: 'Notify me',
  emailSaved: 'Thanks — we’ll also send the reply to {email}.',
  emailFailed: 'That didn’t work. Check the address and try again.',
  reconnecting: 'Connection lost. Reconnecting…',
  loadFailed: 'The chat didn’t load.',
  tryAgain: 'Try again',
  loading: 'Loading…',
  dismissPreview: 'Dismiss',
  attach: 'Attach a file',
  removeFile: 'Remove {name}',
  fileTooBig: '{name} is over {max} MB.',
  fileType: '{name} cannot be sent: images and PDF files only.',
  tooManyFiles: 'Up to {max} files in one message.',
  dropFiles: 'Drop files to send them',
  aFile: '📎 A file',
  home: 'Home',
  continueConversation: 'Continue the conversation',
  showMore: 'Show more',
  showLess: 'Show less',
  aiBadge: 'AI',
  aiTyping: 'Typing…',
  talkToPerson: 'Talk to a person',
  rateTitle: 'How did we do?',
  rateGood: 'Good',
  rateBad: 'Bad',
  rateCommentPlaceholder: 'Anything to add? (optional)',
  rateSend: 'Send',
  rateThanks: 'Thank you for your feedback!',
};

/**
 * The widget's copy in the first of `languages` it has (from bootstrap, best
 * first); English otherwise. The page's own `texts` go on top.
 */
export function textsFor(languages: readonly string[] | undefined): ThreadliveTexts {
  for (const language of languages ?? []) {
    const code = language.slice(0, 2).toLowerCase();
    // English counts too: a visitor who prefers it gets it before their second choice.
    const texts = code === 'en' ? DEFAULT_TEXTS : TRANSLATIONS[code];
    if (texts) return texts;
  }

  return DEFAULT_TEXTS;
}

/** Fills `{name}` placeholders; an unknown one is left as written. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];

    return value === undefined ? match : String(value);
  });
}
