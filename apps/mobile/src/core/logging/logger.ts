// import { getConfig } from '@/core/config';

/**
 * Defines the structure for a log entry.
 */
export type LogEntry = {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: object;
};

/**
 * Defines the available log levels.
 */
export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

/**
 * Defines the function signature for a log transport.
 */
export type LogTransport = (entry: LogEntry) => void;

// Store registered transports
const transports: LogTransport[] = [];

/**
 * Retrieves the current application environment.
 * For MVP, this will return 'local'.
 * TODO: Integrate with Core Configuration Service (Story 1.4)
 * @returns {string} The current application environment.
 */
function getAppEnv(): string {
  return process.env.NODE_ENV || 'local'; // Placeholder
}

/**
 * Formats a log entry for console output.
 * @param {LogEntry} entry - The log entry to format.
 * @returns {string} The formatted log message.
 */
function formatConsoleEntry(entry: LogEntry): string {
  return `[${entry.timestamp}] [${entry.level}] ${entry.message}${entry.context ? ' ' + JSON.stringify(entry.context) : ''}`;
}

/**
 * Default console transport.
 * @param {LogEntry} entry - The log entry.
 */
const consoleTransport: LogTransport = (entry: LogEntry): void => {
  const appEnv = getAppEnv();
  const formattedMessage = formatConsoleEntry(entry);

  switch (entry.level) {
    case 'DEBUG':
      if (appEnv === 'local') {
        console.debug(formattedMessage);
      }
      break;
    case 'INFO':
      if (appEnv === 'local') {
        console.info(formattedMessage);
      }
      break;
    case 'WARN':
      // Potentially log WARN in production too, for now only in local
      if (appEnv === 'local') {
        console.warn(formattedMessage);
      }
      break;
    case 'ERROR':
      console.error(formattedMessage);
      break;
  }
};

// Register the default console transport
transports.push(consoleTransport);

// Hook for custom transports from a single file the user can edit
// This allows end-users to enable Sentry/PostHog/etc by only touching one file.
// Lazy, optional import without require() to satisfy linting rules
void (async () => {
  try {
    const mod = await import('./custom-transports');
    const getCustomTransports = (mod as any).getCustomTransports as
      | (() => LogTransport[])
      | undefined;
    if (typeof getCustomTransports === 'function') {
      const extras: LogTransport[] = getCustomTransports();
      if (Array.isArray(extras)) {
        extras.forEach((t) => {
          if (typeof t === 'function' && !transports.includes(t)) {
            transports.push(t);
          }
        });
      }
    }
  } catch {
    // No custom transports provided; safe to ignore
  }
})();

/**
 * Dispatches a log entry to all registered transports.
 * @param {LogLevel} level - The log level.
 * @param {string | Error} messageOrError - The message or error object.
 * @param {object} [context] - Optional context.
 */
function dispatchLog(
  level: LogLevel,
  messageOrError: string | Error,
  context?: object,
): void {
  const message =
    messageOrError instanceof Error ? messageOrError.message : messageOrError;
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    context:
      messageOrError instanceof Error
        ? { ...context, stack: messageOrError.stack }
        : context,
  };

  transports.forEach((transport) => transport(entry));
}

/**
 * Logs an informational message.
 * @param {string} message - The message to log.
 * @param {object} [context] - Optional context.
 */
export function info(message: string, context?: object): void {
  dispatchLog('INFO', message, context);
}

/**
 * Logs a warning message.
 * @param {string} message - The message to log.
 * @param {object} [context] - Optional context.
 */
export function warn(message: string, context?: object): void {
  dispatchLog('WARN', message, context);
}

/**
 * Logs an error message or error object.
 * @param {Error | string} error - The error object or message to log.
 * @param {object} [context] - Optional context.
 */
export function error(error: Error | string, context?: object): void {
  dispatchLog('ERROR', error, context);
}

/**
 * Logs a debug message.
 * @param {string} message - The message to log.
 * @param {object} [context] - Optional context.
 */
export function debug(message: string, context?: object): void {
  dispatchLog('DEBUG', message, context);
}

/**
 * Registers a new log transport.
 * @param {LogTransport} transport - The transport function to register.
 */
export function registerTransport(transport: LogTransport): void {
  if (typeof transport === 'function' && !transports.includes(transport)) {
    transports.push(transport);
  }
}

/**
 * Clears all registered transports. Mainly for testing purposes.
 */
export function clearTransports(): void {
  transports.length = 0;
  // Re-register the default console transport after clearing
  transports.push(consoleTransport);
}
