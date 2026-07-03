export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_MAP: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function parseLevel(env?: string): LogLevel {
  if (env && env in LEVEL_MAP) return env as LogLevel;
  return 'info';
}

export interface Logger {
  debug(msg: string, meta?: Record<string, unknown>): void;
  info(msg: string, meta?: Record<string, unknown>): void;
  warn(msg: string, meta?: Record<string, unknown>): void;
  error(msg: string, meta?: Record<string, unknown>): void;
}

export function createLogger(level?: string): Logger {
  const threshold = LEVEL_MAP[parseLevel(level)];

  function write(lvl: LogLevel, msg: string, meta?: Record<string, unknown>) {
    if (LEVEL_MAP[lvl] < threshold) return;
    const entry = { timestamp: new Date().toISOString(), level: lvl, message: msg, ...meta };
    const output = JSON.stringify(entry);
    if (lvl === 'error') console.error(output);
    else if (lvl === 'warn') console.warn(output);
    else console.log(output);
  }

  return {
    debug: (msg, meta) => write('debug', msg, meta),
    info: (msg, meta) => write('info', msg, meta),
    warn: (msg, meta) => write('warn', msg, meta),
    error: (msg, meta) => write('error', msg, meta),
  };
}
