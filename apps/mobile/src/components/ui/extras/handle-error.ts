import { toast } from 'sonner-native';

import {
  error as logError,
  info as logInfo,
  warn as logWarn,
} from '@/core/logging';
import { translate } from '@/lib/i18n';

import { extractError } from '../utils';

type Level = 'error' | 'warning' | 'info' | 'success';

type HandleErrorOptions = {
  feature?: string; // e.g. 'auth.login'
  code?: string | number;
  toast?: boolean; // show a toast by default
  level?: Level; // severity for toast + logging
  fallbackMessage?: string; // message to show if error has no message
  dedupeMs?: number; // suppress repeated identical messages within this window
  extra?: Record<string, unknown>; // extra context for logging only
};

// In-memory dedupe store: key -> lastShownAt
const lastShown = new Map<string, number>();

function levelToToastType(
  level: Level,
): 'error' | 'warning' | 'info' | 'success' {
  switch (level) {
    case 'error':
      return 'error';
    case 'warning':
      return 'warning';
    case 'success':
      return 'success';
    default:
      return 'info';
  }
}

function log(
  level: Level,
  messageOrError: string | Error,
  context?: Record<string, unknown>,
) {
  const safeContext = context ? { ...context } : undefined;
  // route to core logger; error accepts Error | string
  if (level === 'error') {
    logError(messageOrError, safeContext);
  } else if (level === 'warning') {
    const msg =
      messageOrError instanceof Error ? messageOrError.message : messageOrError;
    logWarn(msg, safeContext);
  } else {
    const msg =
      messageOrError instanceof Error ? messageOrError.message : messageOrError;
    logInfo(msg, safeContext);
  }
}

export function handleError(
  err: unknown,
  opts: HandleErrorOptions = {},
): { message: string; shown: boolean; deduped: boolean } {
  const {
    feature,
    code,
    toast: showToast = true,
    level = 'error',
    fallbackMessage = translate('common.default_error'),
    dedupeMs = 3000,
    extra,
  } = opts;

  // Derive raw message
  let message: string | undefined;
  if (typeof err === 'string') message = err;
  else if (
    err &&
    typeof err === 'object' &&
    'message' in (err as any) &&
    typeof (err as any).message === 'string'
  )
    message = (err as any).message as string;
  else message = extractError(err) || fallbackMessage;

  // Sanitize technical messages for end users (localized)
  const sanitize = (raw: string, fallback: string): string => {
    let s = raw || '';

    // Enhanced technical noise removal
    s = s
      .replace(/^\s*Error:\s*/i, '')
      .replace(/\[[^\]]+\]/g, '') // remove ALL bracketed content including backend tags and request IDs
      .replace(/Request ID:[^\n]+/i, '')
      .replace(/Server Error/i, '')
      .replace(/Uncaught Error:/i, '')
      .replace(/(backend|supabase) error:/i, '')
      .replace(
        /\b[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\b/gi,
        '',
      ) // remove UUIDs
      .replace(/\bhttps?:\/\/[^\s]+\b/gi, '') // remove URLs
      .replace(/\bfile:\/+[^\s]+\b/gi, '') // remove file paths
      .split('\n')[0]
      .trim();

    const lower = s.toLowerCase();

    // Enhanced authentication error mappings
    if (/(already exists|email.*exists|account.*exists)/i.test(s))
      return translate('auth.signup.email_exists');
    if (/invalid.*account|InvalidAccountId/i.test(s))
      return translate('auth.login.invalid_account');
    if (
      /invalid credentials|wrong password|unauthorized|auth\.signIn/i.test(
        lower,
      )
    )
      return translate('auth.login.login_failed');
    if (
      /invalid.*token|expired.*token|token.*expired|token.*invalid/i.test(lower)
    )
      return translate('auth.reset_password.invalid_token');
    if (
      /invalid.*otp|invalid.*code|code.*invalid|verification.*code/i.test(lower)
    )
      return translate('auth.otp_verification.invalid_code');
    if (/too many requests|rate limit|request.*limit/i.test(lower))
      return translate('common.too_many_requests');
    if (
      /network request failed|network error|failed to fetch|fetch.*error/i.test(
        lower,
      )
    )
      return translate('common.network_error');
    if (/timeout|timed out/i.test(lower)) return translate('common.timeout');
    if (/permission.*denied|access.*denied/i.test(lower))
      return translate('common.permission_denied');
    if (/not found|resource.*not found/i.test(lower))
      return translate('common.not_found');
    if (/cancel|cancelled/i.test(lower)) return translate('common.canceled');
    if (/server.*error|500|internal.*error/i.test(lower))
      return translate('common.server_error');

    // Enhanced technical content detection
    if (s.length > 100) return fallback; // Reduced threshold for longer messages
    if (/\/node_modules\/|\.js:|\.tsx:| at\s+|function|class|object/i.test(raw))
      return fallback;
    if (/[{}()\[\]]/.test(s) && s.length > 30) return fallback; // Likely code/JSON
    if (/[a-f0-9]{32,}/i.test(s)) return fallback; // Likely hashes/IDs

    // Return sanitized or fallback
    return s || fallback;
  };

  const userMessage = sanitize(message || '', fallbackMessage);

  // Log structured context
  // If we have an Error, preserve it for stack capture by transports
  const originalIsError = err instanceof Error;

  log(level, originalIsError ? (err as Error) : message || fallbackMessage, {
    feature,
    code,
    ...extra,
  });

  // Dedupe identical messages for a short window
  const key = `${level}:${feature ?? 'global'}:${userMessage}`;
  const now = Date.now();
  const last = lastShown.get(key) ?? 0;
  const deduped = now - last < dedupeMs;

  let shown = false;
  if (showToast && !deduped) {
    const t = levelToToastType(level);
    const text = userMessage || fallbackMessage;
    if (t === 'success') toast.success(text);
    else if (t === 'warning') toast.warning(text);
    else if (t === 'info') toast.info(text);
    else toast.error(text);
    lastShown.set(key, now);
    shown = true;
  }

  return { message: userMessage || fallbackMessage, shown, deduped };
}

export default handleError;
