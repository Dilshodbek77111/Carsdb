const { createLogger, format, transports } = require('winston');
require('winston-mongodb');

const mongoUrl = process.env.MONGO_URI;
const logCollection = process.env.LOG_DB_COLLECTION || 'app_logs';

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/warn.log', level: 'warn' }),
    new transports.File({ filename: 'logs/combined.log' }),
    new transports.Console({ level: 'info' }),
    new transports.MongoDB({
      level: 'error',
      db: mongoUrl,
      options: { useUnifiedTopology: true },
      collection: logCollection,
      tryReconnect: true,
      storeHost: true
    })
  ],
  exitOnError: false
});

module.exports = logger;
