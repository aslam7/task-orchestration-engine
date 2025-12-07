const express = require("express");
const morgan = require("morgan");
const path = require("path");
process.env["APP_HOME"] = path.dirname(path.basename(__dirname));
require("dotenv").config({
  path: `${process.env["APP_HOME"]}/.env`,
});
const config = require("./config");
const { startWorker } = require("./services/worker.service");
const apiRoutes = require("./routes");
const app = express();

// Parse application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: false }));

// Parse application/json
app.use(express.json());

app.use(morgan("combined"));

app.get("/", (req, res) => {
  res.send("ok");
});

app.get("/health", (req, res) => {
  res.send("ok");
});

app.use("/api", apiRoutes);

async function startServer() {
  await require("./modules/db").connectToDatabase();
  startWorker();
  app.listen(config.PORT, () => {
    console.log(`Server running at http://localhost:${config.PORT}`);
  });
}

startServer();
