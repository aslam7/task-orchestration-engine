const winston = require("winston");
require("winston-daily-rotate-file");
const config = require("../config");

const transport = new winston.transports.DailyRotateFile({
  filename: config.LOGGER_FILEPATH,
  datePattern: "YYYY-MM-DD",
  zippedArchive: true,
  maxSize: config.LOGGER_MAX_SIZE,
  maxFiles: config.LOGGER_MAX_FILES,
});

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({
      format: () => {
        return new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
      },
    }),
    winston.format.printf(({ level, message, timestamp }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [transport, new winston.transports.Console()],
});

module.exports = logger;
