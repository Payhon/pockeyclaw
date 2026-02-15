// Edit this single file to route logs anywhere (Sentry, PostHog, your backend, etc.).
// No other files need to change. You can:
// - Enable multiple destinations at once
// - Filter by level/feature
// - Sample noisy logs
// - Redact context

import type { LogEntry, LogLevel, LogTransport } from './logger';

// ---------- Helpers for flexible routing ----------

type TransportRule = {
  levels?: LogLevel[]; // e.g., ['ERROR', 'WARN']
  includeFeatures?: (string | RegExp)[]; // e.g., ['auth.', /^chatbot\./]
  excludeFeatures?: (string | RegExp)[];
  sample?: number; // 0..1 probability
  redact?: (context?: object) => object | undefined; // remove sensitive fields
  formatMessage?: (entry: LogEntry) => string; // override message format if needed
};

function matchesFeature(feature?: string, patterns?: (string | RegExp)[]) {
  if (!patterns || patterns.length === 0) return true;
  if (!feature) return false;
  return patterns.some((p) =>
    typeof p === 'string' ? feature.startsWith(p) : p.test(feature),
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function withRule(transport: LogTransport, rule: TransportRule): LogTransport {
  const {
    levels,
    includeFeatures,
    excludeFeatures,
    sample,
    redact,
    formatMessage,
  } = rule;
  return (entry: LogEntry) => {
    if (levels && !levels.includes(entry.level)) return;
    const feature = (entry.context as any)?.feature as string | undefined;
    if (includeFeatures && !matchesFeature(feature, includeFeatures)) return;
    if (excludeFeatures && matchesFeature(feature, excludeFeatures)) return;
    if (typeof sample === 'number' && sample >= 0 && sample < 1) {
      if (Math.random() > sample) return;
    }
    const ctx = redact ? redact(entry.context) : entry.context;
    const final: LogEntry = {
      ...entry,
      context: ctx,
      message: formatMessage ? formatMessage(entry) : entry.message,
    };
    transport(final);
  };
}

function composeTransports(
  ...items: (LogTransport | undefined)[]
): LogTransport[] {
  return items.filter((t): t is LogTransport => typeof t === 'function');
}

// ---------- Example Transports (uncomment to enable) ----------

// Example: Sentry transport
// import * as Sentry from '@sentry/react-native';
// const baseSentryTransport: LogTransport = (entry: LogEntry) => {
//   if (entry.level === 'ERROR') {
//     Sentry.captureMessage(entry.message, {
//       level: 'error',
//       extra: entry.context,
//     });
//   } else {
//     Sentry.addBreadcrumb({
//       message: entry.message,
//       level: entry.level.toLowerCase() as any,
//       data: entry.context,
//       timestamp: new Date(entry.timestamp).getTime() / 1000,
//     });
//   }
// };
// const sentryTransport = withRule(baseSentryTransport, {
//   levels: ['ERROR', 'WARN', 'INFO'],
//   // includeFeatures: ['auth.', /^chatbot\./],
//   // sample: 0.5, // optional sampling for info logs
//   redact: (ctx) => ctx && { ...ctx, token: undefined, password: undefined },
// });

// Example: PostHog transport
// import posthog from 'posthog-react-native';
// const basePosthogTransport: LogTransport = (entry: LogEntry) => {
//   // Keep payload small; avoid PII
//   // @ts-expect-error default import binding can vary
//   posthog.capture('app_log', {
//     level: entry.level,
//     message: entry.message,
//     ...entry.context,
//   });
// };
// const posthogTransport = withRule(basePosthogTransport, {
//   levels: ['ERROR', 'WARN'],
//   // sample: 0.25,
//   redact: (ctx) => ctx && { ...ctx, token: undefined, password: undefined },
// });

// Example: Custom backend HTTP logger
// const backendTransport: LogTransport = (entry) => {
//   fetch('https://your-log-endpoint.example/logs', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(entry),
//   }).catch(() => {});
// };
// const httpTransport = withRule(backendTransport, {
//   levels: ['ERROR'],
// });

// ---------- Export active transports ----------

export function getCustomTransports(): LogTransport[] {
  // Enable any combination below; order doesn’t matter.
  return composeTransports();
  // sentryTransport,
  // posthogTransport,
  // httpTransport,
}
