import fs from 'fs';
import path from 'path';
import winston from 'winston';

const logsDir = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const isDev = process.env.NODE_ENV !== 'production';

const jsonFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const devConsoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, requestId, endpoint, statusCode, durationMs, ...meta }) => {
    const rid = requestId ? ` [${requestId}]` : '';
    const ep = endpoint ? ` ${endpoint}` : '';
    const st = statusCode ? ` ${statusCode}` : '';
    const dur = durationMs !== undefined ? ` ${durationMs}ms` : '';
    const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${timestamp} ${level}:${rid}${ep}${st}${dur} ${message}${extra}`;
  })
);

export const logger = winston.createLogger({
  level: 'info',
  format: jsonFormat,
  defaultMeta: { service: 'newsfree365-api' },
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
    }),
    new winston.transports.Console({
      format: isDev ? devConsoleFormat : jsonFormat,
    }),
  ],
});

export default logger;
