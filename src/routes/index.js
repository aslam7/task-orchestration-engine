const router = require("express").Router();
const taskRoutes = require("./task.route");

router.use("/task", taskRoutes);

module.exports = router;
