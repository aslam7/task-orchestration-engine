const config = {
  PORT: process.env.PORT,

  MAX_CONCURRENT_TASKS: Number(process.env.MAX_CONCURRENT_TASKS || 10),

  MONGODB_URI: process.env.MONGODB_URI,

  LOGGER_FILEPATH: `../${process.env["APP_HOME"]}/taskServicelogs`,
  LOGGER_MAX_SIZE: "500m",
  LOGGER_MAX_FILES: "10d",
};

module.exports = config;
