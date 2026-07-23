export const logger = {
  info: (message, meta = '') => console.info(`[info] ${message}`, meta),
  warn: (message, meta = '') => console.warn(`[warn] ${message}`, meta),
  error: (message, meta = '') => console.error(`[error] ${message}`, meta)
};

