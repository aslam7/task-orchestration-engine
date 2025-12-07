const mongoose = require("mongoose");
const logger = require("./logger");
const config = require("../config");

async function connectToDatabase() {
  const dbURI = config.MONGODB_URI || "";
  logger.info(`Connecting to database... ${dbURI.slice(-10)}`);
  return await mongoose
    .connect(dbURI)
    .then(() => {
      logger.info("Database connected!");
      return;
    })
    .catch((err) => {
      logger.error(`Database connection error... ${err}`);
      return;
    });
}

module.exports = {
  connectToDatabase,
};
