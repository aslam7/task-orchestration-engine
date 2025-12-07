const router = require("express").Router();
const controller = require("../controllers/task.controller");

router.post("/", controller.createTask);

router.get("/", controller.getAllTask);

router.get("/status/:taskId", controller.getTaskStatus);

router.put("/cancel/:taskId", controller.getAllTask);

module.exports = router;
