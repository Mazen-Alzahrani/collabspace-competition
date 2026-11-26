type Context = Readonly<Record<string, unknown>>;

const isDev = import.meta.env.DEV;

/**
 * Single logging entry point (never call console.* or a monitoring SDK directly).
 * Do not pass PII. Hook point for Sentry/monitoring later.
 */
export const logger = {
  debug(message: string, context?: Context): void {
    if (isDev) console.debug(message, context ?? '');
  },
  info(message: string, context?: Context): void {
    if (isDev) console.info(message, context ?? '');
  },
  warn(message: string, context?: Context): void {
    console.warn(message, context ?? '');
  },
  error(message: string, context?: Context): void {
    console.error(message, context ?? '');
  },
};
