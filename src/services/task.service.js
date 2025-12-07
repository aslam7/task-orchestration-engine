const logger = require("../modules/logger");
const TaskModel = require("../models/task.model");
const { mandetoryParams, successObj, errorObj } = require("../utils");
const { TASK_STATUS } = require("../enums");

async function createTask(payload) {
  try {
    logger.info(`createTask payload ${JSON.stringify(payload)}`);
    let resp = mandetoryParams(["id", "type", "duration_ms"], payload);
    let { id, type, duration_ms, dependencies } = payload;
    if (resp.error) return resp;
    duration_ms = Number(duration_ms);
    if (duration_ms < 0) {
      return errorObj(`Invalid duration_ms`, null, 400);
    }
    const oldTask = await TaskModel.findOne({ taskId: id }).lean();
    if (oldTask) {
      return errorObj(`Task already exists with give id: ${id}`, null, 400);
    }
    if (!dependencies) dependencies = "[]";
    dependencies = JSON.parse(dependencies);
    const completedDepsCount = dependencies.length
      ? await TaskModel.countDocuments({
          taskId: { $in: dependencies },
          status: TASK_STATUS.COMPLETED,
        })
      : 0;
    const taskObj = {
      taskId: id,
      type,
      durationMs: duration_ms,
      dependencies,
      unresolvedDeps: dependencies.length - completedDepsCount,
      status: TASK_STATUS.QUEUED,
    };
    const task = await TaskModel.create(taskObj);
    return successObj(task, 201);
  } catch (err) {
    logger.error(`ERR createTask, ${err}`);
    return errorObj();
  }
}

async function getTaskStatus(args) {
  try {
    let resp = mandetoryParams(["taskId"], args);
    if (resp.error) return resp;
    const { taskId } = args;
    const task = await TaskModel.findOne({ taskId }).lean();
    if (!task) return errorObj(`Task With Id ${taskId} not fond`, null, 404);
    return successObj(task.status);
  } catch (err) {
    logger.error(`ERR getTaskStatus, ${err}`);
    return errorObj;
  }
}

async function getAllTask({ pageNumber = 1, limit = 0 }) {
  try {
    const skip = (pageNumber - 1) * limit;
    const data = await TaskModel.find({})
      .select({
        _id: 0,
        taskId: 1,
        type: 1,
        durationMs: 1,
        dependencies: 1,
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: 1 })
      .lean();
    return successObj(data);
  } catch (err) {
    logger.error(`ERR getAllTask ${err}`);
    return errorObj();
  }
}

module.exports = {
  createTask,
  getTaskStatus,
  getAllTask,
};
