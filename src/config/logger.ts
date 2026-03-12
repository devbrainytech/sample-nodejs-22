import winston from 'winston';
import { config } from './env';

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
};

winston.addColors(colors);

const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.ms(),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize({ all: true }),
      winston.format.printf((info) => `${info.timestamp} [${info.level}]: ${info.message}`)
    ),
  }),
  new winston.transports.File({
    filename: config.LOG_FILE,
    format: winston.format.combine(
      winston.format.uncolorize(),
      winston.format.printf((info) => `${info.timestamp} [${info.level}]: ${info.message}`)
    ),
  }),
];

export const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  levels,
  format,
  transports,
});

export default logger;
